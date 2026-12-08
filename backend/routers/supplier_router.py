import random
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.suppliers import Supplier, SupplierEditHistory
from schemas.suppliers import SupplierCreate
from routers.auth_router import get_current_user, require_admin
from models.user import User
from models.inventory import Category, StockBatch, Product
from models.orders import OrderItem
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

router = APIRouter(prefix="/suppliers", tags=["suppliers"])


def generate_supplier_code():
    return f"SUP-{random.randint(100000, 999999)}"


@router.get("/")
def get_suppliers(skip: int = 0, limit: int = 200, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    suppliers = db.query(Supplier).offset(skip).limit(limit).all()

    # Single query: batch count, total stock units, total stock value per supplier
    stock_agg = db.query(
        Product.supplier_id,
        func.count(StockBatch.id).label("batch_count"),
        func.coalesce(func.sum(StockBatch.current_quantity), 0).label("total_units"),
        func.coalesce(func.sum(StockBatch.current_quantity * StockBatch.buying_price), 0).label("total_value"),
    ).join(StockBatch, StockBatch.product_id == Product.id)\
     .group_by(Product.supplier_id).all()

    agg_map = {row.supplier_id: row for row in stock_agg}

    return [
        {
            "id": s.id,
            "supplier_code": s.supplier_code,
            "name": s.name,
            "contact_email": s.contact_email,
            "contact_phone": s.contact_phone,
            "contact_person": s.contact_person,
            "address": s.address,
            "payment_terms": s.payment_terms,
            "status": s.status,
            "product_count": len(s.products),
            "category_ids": [c.id for c in s.categories],
            "items_ordered": int(agg_map[s.id].batch_count) if s.id in agg_map else 0,
            "total_stock_units": round(float(agg_map[s.id].total_units), 1) if s.id in agg_map else 0,
            "total_stock_value": round(float(agg_map[s.id].total_value), 2) if s.id in agg_map else 0,
        }
        for s in suppliers
    ]


@router.get("/{supplier_id}")
def get_supplier_detail(supplier_id: int, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    from sqlalchemy.orm import joinedload

    # Load supplier with categories and edit_history in one query
    s = db.query(Supplier)\
        .options(
            joinedload(Supplier.categories),
            joinedload(Supplier.edit_history)
        )\
        .filter(Supplier.id == supplier_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # Count total products and stock batches in single queries
    product_count = db.query(func.count(Product.id)).filter(Product.supplier_id == supplier_id).scalar() or 0
    batch_count = db.query(func.count(StockBatch.id))\
        .join(Product, StockBatch.product_id == Product.id)\
        .filter(Product.supplier_id == supplier_id).scalar() or 0

    # Fetch top 50 products with aggregated batch data using a single JOIN query
    product_rows = db.query(
        Product.id,
        Product.product_name,
        Product.sku,
        func.count(StockBatch.id).label("batch_count"),
        func.coalesce(func.sum(StockBatch.current_quantity), 0).label("total_stock"),
    ).outerjoin(StockBatch, StockBatch.product_id == Product.id)\
     .filter(Product.supplier_id == supplier_id)\
     .group_by(Product.id, Product.product_name, Product.sku)\
     .all()

    products = [
        {
            "id": row.id,
            "product_name": row.product_name,
            "sku": row.sku,
            "batches": row.batch_count,
            "total_stock": round(float(row.total_stock), 1),
        }
        for row in product_rows
    ]

    history = [
        {
            "id": h.id,
            "edited_by": h.edited_by,
            "timestamp": h.timestamp.isoformat() if h.timestamp else None,
            "changes": h.changes,
        }
        for h in sorted(s.edit_history, key=lambda x: x.timestamp if x.timestamp else "", reverse=True)
    ]

    # Aggregated metrics for the supplier
    stats = db.query(
        func.coalesce(func.sum(StockBatch.current_quantity), 0).label("total_units"),
        func.coalesce(func.sum(StockBatch.current_quantity * StockBatch.buying_price), 0).label("total_value")
    ).join(Product, StockBatch.product_id == Product.id)\
     .filter(Product.supplier_id == supplier_id).first()

    total_units = round(float(stats.total_units), 1) if stats else 0
    total_value = round(float(stats.total_value), 2) if stats else 0

    return {
        "id": s.id,
        "supplier_code": s.supplier_code,
        "name": s.name,
        "contact_email": s.contact_email,
        "contact_phone": s.contact_phone,
        "contact_person": s.contact_person,
        "address": s.address,
        "payment_terms": s.payment_terms,
        "status": s.status,
        "product_count": product_count,
        "total_stock_units": total_units,
        "total_stock_value": total_value,
        "category_ids": [c.id for c in s.categories],
        "items_ordered": batch_count,
        "products": products,
        "edit_history": history,
    }


@router.post("/")
def create_supplier(supplier: SupplierCreate, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    data = supplier.model_dump(exclude={'category_ids', 'items_ordered'})
    # Auto-generate supplier_code if not provided
    if not data.get('supplier_code'):
        while True:
            code = generate_supplier_code()
            if not db.query(Supplier).filter(Supplier.supplier_code == code).first():
                data['supplier_code'] = code
                break

    new_supplier = Supplier(**data)
    if supplier.category_ids:
        categories = db.query(Category).filter(Category.id.in_(supplier.category_ids)).all()
        new_supplier.categories = categories
    db.add(new_supplier)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Supplier code or another unique supplier field already exists",
        )
    db.refresh(new_supplier)
    return {
        "id": new_supplier.id,
        "supplier_code": new_supplier.supplier_code,
        "name": new_supplier.name,
        "contact_email": new_supplier.contact_email,
        "contact_phone": new_supplier.contact_phone,
        "contact_person": new_supplier.contact_person,
        "address": new_supplier.address,
        "payment_terms": new_supplier.payment_terms,
        "status": new_supplier.status,
        "category_ids": [c.id for c in new_supplier.categories],
        "items_ordered": 0,
    }


@router.put("/{supplier_id}")
def update_supplier(supplier_id: int, supplier: SupplierCreate, db: Session = Depends(get_db),
                    current_user: User = Depends(get_current_user)):
    if current_user.role not in ["admin", "manager"]:
        raise HTTPException(status_code=403, detail="Admin access required")

    db_supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not db_supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    data = supplier.model_dump(exclude={'category_ids', 'items_ordered'})

    # Track changes for edit history
    changes = {}
    for key, new_val in data.items():
        old_val = getattr(db_supplier, key, None)
        if str(old_val) != str(new_val):
            changes[key] = {"from": str(old_val), "to": str(new_val)}

    for key, value in data.items():
        setattr(db_supplier, key, value)

    if supplier.category_ids is not None:
        categories = db.query(Category).filter(Category.id.in_(supplier.category_ids)).all()
        db_supplier.categories = categories

    if changes:
        history_entry = SupplierEditHistory(
            supplier_id=supplier_id,
            edited_by=current_user.user_id,
            changes=json.dumps(changes)
        )
        db.add(history_entry)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Supplier code or another unique supplier field already exists",
        )
    return {"message": "Supplier updated"}


@router.delete("/{supplier_id}")
def delete_supplier(supplier_id: int, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    product_count = db.query(Product).filter(Product.supplier_id == supplier_id).count()
    if product_count:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Cannot delete supplier because it is assigned to "
                f"{product_count} product(s). Reassign those products first."
            ),
        )
    db.delete(supplier)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete supplier because related records still exist",
        )
    return {"message": "Supplier deleted"}
