from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from database import engine, get_db, Base
from models import Category, Goal
from schemas import (
    CategoryCreate, CategoryResponse,
    GoalCreate, GoalUpdate, GoalResponse,
    StatsResponse
)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Goals API")

# CORS for frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============ Categories ============

@app.get("/api/categories", response_model=list[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).order_by(Category.order).all()


@app.post("/api/categories", response_model=CategoryResponse)
def create_category(category: CategoryCreate, db: Session = Depends(get_db)):
    db_category = Category(**category.model_dump())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@app.delete("/api/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(category)
    db.commit()
    return {"ok": True}


# ============ Goals ============

@app.get("/api/goals", response_model=list[GoalResponse])
def get_goals(db: Session = Depends(get_db)):
    return db.query(Goal).all()


@app.post("/api/goals", response_model=GoalResponse)
def create_goal(goal: GoalCreate, db: Session = Depends(get_db)):
    # Verify category exists
    category = db.query(Category).filter(Category.id == goal.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    db_goal = Goal(**goal.model_dump())
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    return db_goal


@app.patch("/api/goals/{goal_id}", response_model=GoalResponse)
def update_goal(goal_id: int, goal: GoalUpdate, db: Session = Depends(get_db)):
    db_goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not db_goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    update_data = goal.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_goal, key, value)

    db_goal.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(db_goal)
    return db_goal


@app.post("/api/goals/{goal_id}/toggle", response_model=GoalResponse)
def toggle_goal(goal_id: int, db: Session = Depends(get_db)):
    db_goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not db_goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    db_goal.completed = not db_goal.completed
    db_goal.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(db_goal)
    return db_goal


@app.delete("/api/goals/{goal_id}")
def delete_goal(goal_id: int, db: Session = Depends(get_db)):
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    db.delete(goal)
    db.commit()
    return {"ok": True}


# ============ Stats ============

@app.get("/api/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    total = db.query(Goal).count()
    completed = db.query(Goal).filter(Goal.completed == True).count()
    percent = (completed * 100 // total) if total > 0 else 0
    return StatsResponse(total=total, completed=completed, percent=percent)


# ============ Seed Data ============

@app.post("/api/reset")
def reset_database(db: Session = Depends(get_db)):
    """Clear all data from the database."""
    db.query(Goal).delete()
    db.query(Category).delete()
    db.commit()
    return {"message": "Database reset"}


@app.post("/api/seed")
def seed_database(db: Session = Depends(get_db)):
    """Seed the database with initial goals from the HTML mockup."""
    # Check if already seeded (check goals too, not just categories)
    if db.query(Goal).count() > 0:
        return {"message": "Database already seeded"}

    # Categories with their goals
    seed_data = [
        {
            "name": "Software / AI",
            "color": "violet",
            "order": 0,
            "goals": [
                {"title": "Create crow as refactor/rebrand from letta", "tag": "agent", "description": "autonomous coding system"},
                {"title": "Create karla as coding agent to replace letta-code", "tag": "agent", "description": "code generation"},
            ]
        },
        {
            "name": "Robotics / Sim2Real",
            "color": "sky",
            "order": 1,
            "goals": [
                {"title": "Camera alignment for sim2real", "tag": "calibration", "description": "vision pipeline"},
                {"title": "IRL research and sim2real transfer", "tag": "research", "description": "inverse reinforcement learning"},
                {"title": "Purchase OpenArm bimanual robot", "tag": "hardware", "description": "$5k investment"},
            ]
        },
        {
            "name": "Infrastructure",
            "color": "amber",
            "order": 2,
            "goals": [
                {"title": "AMD Driver/ROCm development", "tag": "gpu", "description": "get shared mem working on local machine"},
                {"title": "Build office/apartment building", "tag": "construction", "description": "considering shipping containers"},
            ]
        },
        {
            "name": "Health / Daily",
            "color": "emerald",
            "order": 3,
            "goals": [
                {"title": "Drink more water/tea/sparkling water", "tag": "daily", "description": "hydration habit"},
                {"title": "Get steps early daily — 10k target", "tag": "daily", "description": "morning priority"},
                {"title": "Sweat on elliptical", "tag": "daily", "description": "cardio session"},
            ]
        },
        {
            "name": "Agriculture",
            "color": "rose",
            "order": 4,
            "goals": [
                {"title": "House plant care plan + reminders", "tag": "plants", "description": "custom schedules per species"},
                {"title": "Get hydroponics setup working", "tag": "hydro", "description": "strawberry system"},
            ]
        },
    ]

    for cat_data in seed_data:
        goals_data = cat_data.pop("goals")
        category = Category(**cat_data)
        db.add(category)
        db.flush()  # Get the category ID

        for goal_data in goals_data:
            goal = Goal(category_id=category.id, **goal_data)
            db.add(goal)

    db.commit()
    return {"message": "Database seeded successfully"}
