# Goals // Control

Personal goal tracking app with FastAPI backend and React frontend.

## Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Runs on http://localhost:8000

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on http://localhost:5173

## API

- `GET /api/categories` - List all categories with goals
- `GET /api/stats` - Get completion stats
- `POST /api/goals` - Create goal
- `POST /api/goals/{id}/toggle` - Toggle completion
- `DELETE /api/goals/{id}` - Delete goal
- `POST /api/seed` - Seed initial data

## Future

- Kotlin Android app
- WearOS companion
- iOS app (Compose Multiplatform)
