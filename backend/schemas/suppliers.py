import re
from pydantic import BaseModel, field_validator
from typing import Optional

class SupplierBase(BaseModel):
    supplier_code: Optional[str] = None  # Auto-generated if not provided
    name: str
    contact_email: str
    contact_phone: str
    contact_person: str
    address: str
    payment_terms: str
    status: str
    category_ids: list[int] = []
    items_ordered: int = 0

    @field_validator('contact_phone')
    @classmethod
    def validate_phone(cls, v):
        if not v:
            return v
        if not re.match(r'^(\d{10}|\+\d{10,15})$', v):
            raise ValueError('Invalid phone number format. Must be 10 digits or international format.')
        return v

class SupplierCreate(SupplierBase):
    pass

class SupplierResponse(SupplierBase):
    id: int

    class Config:
        from_attributes = True
