from celery import Celery
from dotenv import load_dotenv
import os
import time

# Load environment variables, which handles reading the .env file
load_dotenv()

# Get URLs from environment variables (set in .env, used by Docker Compose)
BROKER_URL = os.getenv("BROKER_URL") 
BACKEND_URL = os.getenv("BACKEND_URL") 

celery_app = Celery(
    "documind_tasks", 
    broker=BROKER_URL, 
    backend=BACKEND_URL
)

# Placeholder for the LangGraph agent pipeline
@celery_app.task(name="process_meeting_task")
def process_meeting_task(meeting_id: str, audio_path: str):
    """Simulates the 30-second multi-agent processing task."""
    print(f"--- STARTING TASK for Meeting ID: {meeting_id} ---")
    time.sleep(30) # Simulate time taken by Whisper, Claude, LangGraph
    result = {
        "meeting_id": meeting_id,
        "status": "COMPLETED",
        "action_items_extracted": 5,
    }
    print(f"--- TASK COMPLETED. Result: {result} ---")
    return result