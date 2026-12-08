from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.contact import ContactMessage
from schemas.contact_schema import ContactMessageCreate, ContactMessageResponse

from routers.auth_router import require_admin

router = APIRouter(prefix="/contact", tags=["Contact"])

@router.post("/", response_model=ContactMessageResponse)
def submit_contact_form(message: ContactMessageCreate, db: Session = Depends(get_db)):
    db_msg = ContactMessage(**message.model_dump())
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    return db_msg

@router.get("/admin", response_model=list[ContactMessageResponse])
def get_all_contacts(db: Session = Depends(get_db), admin=Depends(require_admin)):
    return db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()
