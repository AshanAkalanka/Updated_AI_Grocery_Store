from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    supplier_code = Column(String(20), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    
    contact_email = Column(String(255), nullable=False)
    contact_phone = Column(String(50), nullable=False) 
    contact_person = Column(String(255), nullable=False)
    address = Column(String(500), nullable=False)
    payment_terms = Column(String(255), nullable=False)
    status = Column(String(50), nullable=False, default="Active")

    products = relationship("Product", back_populates="supplier")
    edit_history = relationship("SupplierEditHistory", back_populates="supplier", cascade="all, delete-orphan")
    categories = relationship("Category", secondary="supplier_categories", backref="suppliers")

supplier_categories_association = Table(
    'supplier_categories',
    Base.metadata,
    Column('supplier_id', Integer, ForeignKey('suppliers.id', ondelete="CASCADE"), primary_key=True),
    Column('category_id', Integer, ForeignKey('categories.id', ondelete="CASCADE"), primary_key=True),
    extend_existing=True
)


class SupplierEditHistory(Base):
    __tablename__ = "supplier_edit_history"
    id = Column(Integer, primary_key=True, index=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"), nullable=False)
    edited_by = Column(Integer, nullable=False) # Stores the user_id of the admin making the edit
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    changes = Column(Text, nullable=False) # Will store a JSON string of what exactly changed

    supplier = relationship("Supplier", back_populates="edit_history")