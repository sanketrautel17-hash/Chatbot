from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.apis.routers.chat_router import router

app = FastAPI(
    title="Sanket Chat API",
    description="A positive and enthusiastic chatbot powered by Sanket's personality!",
    version="1.0.0",
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/")
def read_root():
    return {
        "message": "Welcome to Sanket Chat API! 💪",
        "status": "healthy",
        "personality": "Positive, Enthusiastic, Early Riser!",
    }
