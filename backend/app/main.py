from fastapi import FastAPI, HTTPException, File, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import uuid

# Import the Celery task defined in worker.py
from app.worker import process_meeting_task 

# Load environment variables (essential for reading API keys and URLs)
load_dotenv()
app = FastAPI(title="DocuMind API")

# --- CORS Configuration ---
origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- WebSocket Manager (Placeholder) ---
class LiveMeetingManager:
    """Manages active WebSocket connections for live transcription."""
    def __init__(self):
        self.active_connections: dict[str, list[WebSocket]] = {}
    
    async def connect(self, meeting_id: str, websocket: WebSocket):
        await websocket.accept()
        if meeting_id not in self.active_connections:
            self.active_connections[meeting_id] = []
        self.active_connections[meeting_id].append(websocket)
    
    def disconnect(self, meeting_id: str, websocket: WebSocket):
        if meeting_id in self.active_connections:
            self.active_connections[meeting_id].remove(websocket)

manager = LiveMeetingManager()
# --- End WebSocket Manager ---

@app.get("/health")
def health_check():
    """Simple check to ensure the API is running."""
    return {"status": "ok", "service": "DocuMind API"}

@app.post("/api/meetings/upload")
async def upload_meeting_recording(file: UploadFile = File(...)):
    """Handles file upload and queues the Celery task."""
    
    meeting_id = str(uuid.uuid4())
    audio_path = f"/temp_uploads/{meeting_id}_{file.filename}"
    
    # 1. Save the file (Simulated for this step)
    # 2. Enqueue the task
    task = process_meeting_task.delay(meeting_id, audio_path)
    
    return {
        "message": f"Processing started for {file.filename}",
        "meeting_id": meeting_id,
        "task_id": task.id,
        "status_url": f"/api/tasks/{task.id}"
    }

@app.get("/api/tasks/{task_id}")
def get_task_status(task_id: str):
    """Retrieves the status of an asynchronous task."""
    task = process_meeting_task.AsyncResult(task_id)
    return {
        'state': task.state,
        'result': task.result
    }

@app.websocket("/ws/meeting/{meeting_id}")
async def websocket_endpoint(websocket: WebSocket, meeting_id: str):
    await manager.connect(meeting_id, websocket)
    try:
        while True:
            # Keep the connection alive
            await websocket.receive_text() 
    except WebSocketDisconnect:
        manager.disconnect(meeting_id, websocket)