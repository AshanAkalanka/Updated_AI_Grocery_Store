from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class ContactMessageCreate(BaseModel):
    name: Optional[str] = None
    email: EmailStr
    phone: Optional[str] = None
    comment: str

class ContactMessageResponse(ContactMessageCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
