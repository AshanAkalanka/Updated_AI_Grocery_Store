from pydantic import BaseModel, Field

class CartAdd(BaseModel):
    batch_id: int
    quantity: int = Field(default=1, ge=1)

class CartUpdate(BaseModel):
    batch_id: int
    quantity: int
