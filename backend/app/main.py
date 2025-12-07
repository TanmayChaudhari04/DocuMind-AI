from fastapi import FastAPI, HTTPException, File, UploadFile, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from dotenv import load_dotenv
import os
import uuid
import sqlalchemy.exc

from app.worker import process_meeting_task 
from app.database import engine, Base, get_db
from app import models 

load_dotenv()

def create_tables():
    print("--- Checking Database Connection ---")
    try:
        Base.metadata.create_all(bind=engine)
        print("--- ✅ Database tables created successfully ---")
    except sqlalchemy.exc.OperationalError as e:
        print(f"--- ❌ Warning: Could not connect to database: {e} ---")

create_tables()

app = FastAPI(title="DocuMind API")

origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- WebSocket Manager ---
class LiveMeetingManager:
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

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "DocuMind API"}

# --- 1. Upload Endpoint ---
@app.post("/api/meetings/upload")
async def upload_meeting_recording(file: UploadFile = File(...)):
    if not file.content_type.startswith('audio/') and not file.content_type.startswith('video/'):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload audio or video.")

    meeting_id = str(uuid.uuid4())
    
    # Ensure directory exists
    os.makedirs("/temp_uploads", exist_ok=True)
    
    audio_path = f"/temp_uploads/{meeting_id}_{file.filename}"
    
    # Save file to disk
    with open(audio_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # Trigger Celery Task
    task = process_meeting_task.delay(meeting_id, audio_path)
    
    return {"message": "Processing started", "meeting_id": meeting_id, "task_id": task.id}

# --- 2. GET ALL MEETINGS (New!) ---
@app.get("/api/meetings")
def get_meetings(db: Session = Depends(get_db)):
    """Fetch all meetings sorted by newest first."""
    meetings = db.query(models.Meeting).order_by(models.Meeting.start_time.desc()).all()
    return meetings

# --- 3. GET MEETING DETAILS (New!) ---
@app.get("/api/meetings/{meeting_id}")
def get_meeting_details(meeting_id: str, db: Session = Depends(get_db)):
    """Fetch a single meeting and its insights."""
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    # Return explicit dict to ensure insights are included
    return {
        "id": meeting.id,
        "title": meeting.title,
        "status": meeting.status,
        "transcript": meeting.transcript_text,
        "insights": meeting.insights  # This pulls from the relationship
    }

# --- 4. DELETE MEETING (New!) ---
@app.delete("/api/meetings/{meeting_id}")
def delete_meeting(meeting_id: str, db: Session = Depends(get_db)):
    """Delete a meeting and its associated data."""
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    # Delete associated insights first (due to foreign key)
    db.query(models.MeetingInsight).filter(models.MeetingInsight.meeting_id == meeting_id).delete()
    
    # Delete the meeting record
    db.delete(meeting)
    db.commit()
    
    # Try to clean up uploaded files (best effort, don't fail if file doesn't exist)
    try:
        import glob
        files = glob.glob(f"/temp_uploads/{meeting_id}_*")
        for file_path in files:
            if os.path.exists(file_path):
                os.remove(file_path)
                print(f"--- 🗑️ Deleted file: {file_path} ---")
    except Exception as e:
        print(f"--- ⚠️ Could not delete files: {e} ---")
    
    return {"message": "Meeting deleted successfully", "meeting_id": meeting_id}

@app.get("/api/tasks/{task_id}")
def get_task_status(task_id: str):
    task = process_meeting_task.AsyncResult(task_id)
    return {'state': task.state, 'result': task.result}

@app.websocket("/ws/meeting/{meeting_id}")
async def websocket_endpoint(websocket: WebSocket, meeting_id: str):
    await manager.connect(meeting_id, websocket)
    try:
        while True:
            await websocket.receive_text() 
    except WebSocketDisconnect:
        manager.disconnect(meeting_id, websocket)