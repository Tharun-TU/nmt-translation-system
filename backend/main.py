from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import MarianMTModel, MarianTokenizer
import os

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model configuration
MODEL_NAME = "Helsinki-NLP/opus-mt-en-hi"
tokenizer = None
model = None

class TranslationRequest(BaseModel):
    text: str

@app.on_event("startup")
async def load_model():
    global tokenizer, model
    print("⏳ Loading AI Model... (This runs once)")
    try:
        tokenizer = MarianTokenizer.from_pretrained(MODEL_NAME)
        model = MarianMTModel.from_pretrained(MODEL_NAME)
        print("✅ Model Loaded Successfully! System is ready.")
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        raise RuntimeError("Failed to load model")

@app.post("/translate")
async def translate(request: TranslationRequest):
    if not tokenizer or not model:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        inputs = tokenizer(request.text, return_tensors="pt", padding=True, truncation=True)
        translated_tokens = model.generate(**inputs, num_beams=4, max_length=512, early_stopping=True)
        translation = tokenizer.batch_decode(translated_tokens, skip_special_tokens=True)[0]
        return {"translation": translation}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Mount frontend static files
# Ensure the directory exists before mounting, or handle it gracefully
frontend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
else:
    print(f"Warning: Frontend directory not found at {frontend_path}")
