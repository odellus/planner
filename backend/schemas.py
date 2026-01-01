from pydantic import BaseModel
from datetime import datetime


# Category schemas
class CategoryBase(BaseModel):
    name: str
    color: str
    order: int = 0


class CategoryCreate(CategoryBase):
    pass


class GoalResponse(BaseModel):
    id: int
    category_id: int
    title: str
    tag: str | None
    description: str | None
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CategoryResponse(CategoryBase):
    id: int
    goals: list[GoalResponse] = []

    class Config:
        from_attributes = True


# Goal schemas
class GoalCreate(BaseModel):
    category_id: int
    title: str
    tag: str | None = None
    description: str | None = None


class GoalUpdate(BaseModel):
    title: str | None = None
    tag: str | None = None
    description: str | None = None
    completed: bool | None = None
    category_id: int | None = None


# Stats
class StatsResponse(BaseModel):
    total: int
    completed: int
    percent: int
