from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, Literal
from uuid import uuid4

app = FastAPI(
    title="VisionAI Engine",
    description="VisionAI Text-to-Video and Image-to-Video API",
    version="1.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class VideoRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    mode: Literal["text", "image"] = "text"
    prompt: Optional[str] = Field(default=None, max_length=2000)
    image_url: Optional[str] = Field(default=None, alias="imageUrl")
    style: Optional[str] = "Cinematic"


@app.get("/")
def home():
    return {
        "application": "VisionAI",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "gpu": "Tesla T4"
    }


@app.get("/models")
def models():
    return {
        "available_models": [],
        "message": "No video model is connected yet."
    }


@app.post("/generate")
def generate_video(request: VideoRequest):

    if request.mode == "text":
        if not request.prompt or not request.prompt.strip():
            raise HTTPException(
                status_code=400,
                detail="A prompt is required for text-to-video."
            )

    elif request.mode == "image":
        if not request.image_url:
            raise HTTPException(
                status_code=400,
                detail="An image is required for image-to-video."
            )

    # Temporary job identifier.
    # Actual AI generation will be connected later.
    job_id = str(uuid4())

    return {
        "status": "queued",
        "message": "Request received. AI model integration is pending.",
        "provider": "VISIONAI_ENGINE",
        "jobId": job_id,
        "videoUrl": None
    }
