from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from database import engine, get_db, Base
import os
from passlib.context import CryptContext
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


# Import your routers and models
from routers.chat_router import router as chat_router
from routers.auth_router import router as auth_router
from routers.inventory_router import router as inventory_router
from routers.supplier_router import router as supplier_router
from routers.cart_router import router as cart_router
from routers.order_router import router as order_router
from routers.feedback_router import router as feedback_router
from routers.ml_router import router as ml_router
from routers.recommendation_router import router as recommendation_router
from routers.payment_router import router as payment_router
from routers.contact_router import router as contact_router
from websocket_manager import manager as ws_manager
from models import orders, chat, cart, feedback, feedback_product, inventory, suppliers, user, contact

# Create tables in the database
Base.metadata.create_all(bind=engine)

from fastapi.staticfiles import StaticFiles

app = FastAPI(title="FreshCart Supermarket API")

# ── Rate Limiter (slowapi) ───────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    print(f"Validation Error for {request.url}: {exc.errors()}")
    print(f"Body: {exc.body}")
    return JSONResponse(status_code=422, content={"detail": exc.errors()})

from fastapi import HTTPException
@app.exception_handler(HTTPException)
async def custom_http_exception_handler(request, exc):
    print(f"HTTP Exception at {request.url}: {exc.status_code} - {exc.detail}")
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})

PICTURES_DIR = os.environ.get("PICTURES_DIR", "/app/pictures")
PAYMENT_SLIPS_DIR = os.environ.get("PAYMENT_SLIPS_DIR", "/app/payment_slips")
os.makedirs(PICTURES_DIR, exist_ok=True)
os.makedirs(PAYMENT_SLIPS_DIR, exist_ok=True)
app.mount("/pictures", StaticFiles(directory=PICTURES_DIR), name="pictures")
app.mount("/payment-slips", StaticFiles(directory=PAYMENT_SLIPS_DIR), name="payment_slips")

# --- CORS Middleware ---
_frontend_url = os.environ.get("FRONTEND_PUBLIC_URL", "").rstrip("/")
_allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
if _frontend_url and _frontend_url not in _allowed_origins:
    _allowed_origins.append(_frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router)
app.include_router(auth_router)
app.include_router(inventory_router)
app.include_router(supplier_router)
app.include_router(cart_router)
app.include_router(order_router)
app.include_router(feedback_router)
app.include_router(ml_router)
app.include_router(recommendation_router)
app.include_router(payment_router)
app.include_router(contact_router)

# ─── Seed Admin Account on Startup ───────────────────────────────────────────
def seed_admin():
    from database import SessionLocal
    from models.user import User
    db = SessionLocal()
    try:
        admin_email = os.getenv("ADMIN_EMAIL", "admin@freshcart.lk")
        existing = db.query(User).filter(User.email == admin_email).first()
        if not existing:
            pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
            admin_pw = os.getenv("ADMIN_PASSWORD")
            if not admin_pw:
                import secrets
                import string
                alphabet = string.ascii_letters + string.digits + string.punctuation
                admin_pw = ''.join(secrets.choice(alphabet) for i in range(16))
                print(f"[SECURITY] Generated random password for admin account: {admin_pw}")
            admin = User(
                email=admin_email,
                password_hash=pwd_context.hash(admin_pw),
                first_name=os.getenv("ADMIN_FIRSTNAME", "Market"),
                last_name=os.getenv("ADMIN_LASTNAME", "Admin"),
                role="admin",
                is_active=True,
            )
            db.add(admin)
            db.commit()
            print(f"[SEED] Admin account created: {admin_email}")
    except IntegrityError:
        # Multiple Uvicorn workers start concurrently. Another worker may
        # create the same admin after this worker's initial existence check.
        db.rollback()
        print(f"[SEED] Admin account already exists: {admin_email}")
    except Exception as e:
        print(f"[SEED] Error seeding admin: {e}")
        db.rollback()
    finally:
        db.close()

@app.on_event("startup")
def startup_event():
    seed_admin()
    # INF-3: Warn if BACKEND_PUBLIC_URL is not set
    if not os.environ.get("BACKEND_PUBLIC_URL"):
        print(
            "[WARNING] BACKEND_PUBLIC_URL is not set. "
            "PayHere notify_url and product image URLs will default to "
            "http://localhost:8000 which is unreachable from external services. "
            "Set BACKEND_PUBLIC_URL=https://your-domain.com in .env for production."
        )
    # ML-1: Pre-train forecasting model in background so the admin panel
    # loads instantly on first visit instead of blocking for minutes.
    import threading
    from database import SessionLocal
    from ml import forecaster
    def _train_in_background():
        try:
            db = SessionLocal()
            print("[ML] Background training started…")
            forecaster.train_forecaster(db)
            print("[ML] Background training complete.")
        except Exception as e:
            print(f"[ML] Background training failed: {e}")
        finally:
            db.close()
    threading.Thread(target=_train_in_background, daemon=True).start()




# ── WebSocket: Admin notification channel ─────────────────────────────────────
# Browsers cannot send custom headers during the WS handshake, so the JWT
# token is accepted as a query parameter and validated server-side.
@app.websocket("/ws/admin")
async def websocket_admin(websocket: WebSocket, token: str = Query(...)):
    from routers.auth_router import get_current_user
    from database import SessionLocal
    db = SessionLocal()
    try:
        user_obj = get_current_user(token=token, db=db)
        if user_obj.role != "admin":
            await websocket.close(code=4003)
            return
    except Exception:
        await websocket.close(code=4001)
        return
    finally:
        db.close()

    await ws_manager.connect_admin(websocket)
    try:
        while True:
            # Keep the connection alive; we only push from the server side
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_admin(websocket)


# ── WebSocket: Customer notification channel ──────────────────────────────────
@app.websocket("/ws/notifications")
async def websocket_customer(websocket: WebSocket, token: str = Query(...)):
    from routers.auth_router import get_current_user
    from database import SessionLocal
    db = SessionLocal()
    try:
        user_obj = get_current_user(token=token, db=db)
        user_id = user_obj.user_id
    except Exception:
        await websocket.close(code=4001)
        return
    finally:
        db.close()

    await ws_manager.connect_user(websocket, user_id)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_user(websocket, user_id)

@app.get("/")
def root():
    return {"message": "Welcome to the FreshCart Supermarket API backend!"}

@app.get("/health", include_in_schema=False)
def health():
    """Lightweight container health check that does not require authentication."""
    return {"status": "ok"}

@app.get("/test-db")
def test_database_connection(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "success", "message": "Successfully connected to PostgreSQL!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database connection failed: {str(e)}")
