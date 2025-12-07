from celery import Celery
from dotenv import load_dotenv
import os
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import Meeting, MeetingInsight
from app.services.whisper_service import transcribe_audio
from app.services.llm_service import analyze_transcript
from datetime import datetime

load_dotenv()

BROKER_URL = os.getenv("BROKER_URL") 
BACKEND_URL = os.getenv("BACKEND_URL") 

celery_app = Celery("documind_tasks", broker=BROKER_URL, backend=BACKEND_URL)

@celery_app.task(name="process_meeting_task")
def process_meeting_task(meeting_id: str, audio_path: str):
    print(f"--- 🚀 Processing Meeting {meeting_id} ---")
    db: Session = SessionLocal()
    
    try:
        # 0. Create Meeting Record
        meeting = Meeting(id=meeting_id, title="Uploaded Meeting", status="processing")
        db.add(meeting)
        db.commit()

        # 1. Transcribe (Whisper)
        # For MVP: If file doesn't exist (simulated), use dummy text
        transcript_text = ""
        if os.path.exists(audio_path):
            print("--- 🎤 Transcribing Audio... ---")
            transcription = transcribe_audio(audio_path)
            transcript_text = transcription["text"]
        else:
            print("--- ⚠️ File not found (MVP mode), using sample transcript ---")
            transcript_text = """
            John: Hey everyone, let's discuss the project. We need to finish the login page by Friday.
            Sarah: I can take that. I'll need the designs from Mike.
            Mike: I'm blocked because my Figma license expired. That's a risk.
            John: Okay, decision made: we will switch to linear for tracking.
            """
        
        # Update DB with transcript
        meeting.transcript_text = transcript_text
        db.commit()

        # 2. Analyze (Llama 3 Analyst Agent)
        print("--- 🧠 Running Analyst Agent... ---")
        insights = analyze_transcript(transcript_text)

        # 3. Save Insights to DB
        # Save Action Items
        for item in insights.get("action_items", []):
            db.add(MeetingInsight(
                meeting_id=meeting_id,
                insight_type="action_item",
                content=item["content"],
                meta_data=item.get("meta_data", {})
            ))
        
        # Save Decisions
        for item in insights.get("decisions", []):
            db.add(MeetingInsight(
                meeting_id=meeting_id,
                insight_type="decision",
                content=item["content"],
                meta_data=item.get("meta_data", {})
            ))
            
        # Save Risks
        for item in insights.get("risks", []):
            db.add(MeetingInsight(
                meeting_id=meeting_id,
                insight_type="risk",
                content=item["content"],
                meta_data=item.get("meta_data", {})
            ))

        meeting.status = "completed"
        db.commit()
        print(f"--- ✅ Meeting {meeting_id} Processed Successfully ---")
        
        return {"status": "success", "meeting_id": meeting_id}

    except Exception as e:
        print(f"--- ❌ Error Processing Meeting: {e} ---")
        if meeting:
            meeting.status = "failed"
            db.commit()
        return {"status": "failed", "error": str(e)}
    finally:
        db.close()