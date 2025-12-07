from groq import Groq
import os
import ffmpeg

# Initialize Groq client
groq_api_key = os.getenv("GROQ_API_KEY")
if not groq_api_key:
    print("--- ⚠️ WARNING: GROQ_API_KEY not found in environment ---")
    client = None
else:
    client = Groq(api_key=groq_api_key)
    print("--- ✅ Groq client initialized ---")

def transcribe_audio(file_path: str) -> dict:
    """
    Transcribes an audio file using Groq's Whisper API.
    Returns a dictionary with text and segments.
    """
    if not client:
        raise ValueError("GROQ_API_KEY not configured. Please add it to your .env file.")
    
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Audio file not found: {file_path}")

    print(f"--- 🎤 Groq Service: Extracting audio from {file_path}... ---")
    
    # Extract audio to mp3 (Groq supports mp3, mp4, mpeg, mpga, m4a, wav, webm)
    audio_path = f"{file_path}.mp3"
    
    try:
        # Convert to mp3 format for Groq API
        (
            ffmpeg
            .input(file_path)
            .output(audio_path, ac=1, ar=16000, audio_bitrate='64k')
            .run(cmd="ffmpeg", capture_stdout=True, capture_stderr=True, overwrite_output=True)
        )
        print("--- ✅ Audio extraction successful ---")
    except ffmpeg.Error as e:
        print(f"--- ❌ FFmpeg Error: {e.stderr.decode()} ---")
        raise e

    if os.path.exists(audio_path):
        file_size = os.path.getsize(audio_path)
        print(f"--- ℹ️ Audio File Size: {file_size} bytes ({file_size / 1024 / 1024:.2f} MB) ---")
    
    print("--- 🎤 Groq Service: Sending to Groq API for transcription... ---")
    
    try:
        # Open the audio file and send to Groq
        with open(audio_path, "rb") as audio_file:
            transcription = client.audio.transcriptions.create(
                file=(os.path.basename(audio_path), audio_file.read()),
                model="whisper-large-v3-turbo",  # Fast and accurate
                response_format="verbose_json",  # Get timestamps
                temperature=0.0  # Deterministic output
            )
        
        print("--- ✅ Transcription complete ---")
        
        # Convert Groq response to our expected format
        segments_list = []
        if hasattr(transcription, 'segments') and transcription.segments:
            for segment in transcription.segments:
                segments_list.append({
                    "start": segment.get('start', 0),
                    "end": segment.get('end', 0),
                    "text": segment.get('text', '')
                })
                print(f"[{segment.get('start', 0):.2f}s -> {segment.get('end', 0):.2f}s] {segment.get('text', '')}")
        
        result = {
            "text": transcription.text,
            "segments": segments_list,
            "language": getattr(transcription, 'language', 'en')
        }
        
    except Exception as e:
        print(f"--- ❌ Groq API Error: {str(e)} ---")
        raise e
    finally:
        # Cleanup temp file
        if os.path.exists(audio_path):
            os.remove(audio_path)
    
    return result