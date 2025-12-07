import os
from typing import List, Optional
from langchain_community.chat_models import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field
from langchain_core.output_parsers import JsonOutputParser

# --- Pydantic Models for Structured Output ---
class InsightMetadata(BaseModel):
    owner: Optional[str] = Field(description="Who is responsible for the item")
    priority: Optional[str] = Field(description="Priority level: High, Medium, Low")
    confidence: Optional[str] = Field(description="Confidence level of the extraction")
    severity: Optional[str] = Field(description="Severity of the risk")
    deadline: Optional[str] = Field(description="Deadline for the action item")

class InsightItem(BaseModel):
    content: str = Field(description="The actual text of the action item, decision, or risk")
    meta_data: InsightMetadata = Field(description="Metadata associated with the insight")

class MeetingInsights(BaseModel):
    action_items: List[InsightItem] = Field(description="List of action items")
    decisions: List[InsightItem] = Field(description="List of decisions made")
    risks: List[InsightItem] = Field(description="List of risks identified")

# --- Configuration ---
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://ollama:11434")
MODEL_NAME = os.getenv("LLM_MODEL", "llama3.1:8b")

# --- LangChain Setup ---
llm = ChatOllama(
    base_url=OLLAMA_HOST,
    model=MODEL_NAME,
    temperature=0, # Deterministic output
    format="json"  # Force JSON mode in Ollama
)

parser = JsonOutputParser(pydantic_object=MeetingInsights)

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert Business Analyst AI. Your job is to analyze meeting transcripts and extract structured insights.\n{format_instructions}"),
    ("human", "Here is the transcript:\n\n{transcript}")
])

chain = prompt | llm | parser

def analyze_transcript(transcript_text: str) -> dict:
    """
    Sends the transcript to Llama 3 via LangChain and returns structured JSON insights.
    """
    print(f"--- 🧠 Analyst Agent: Processing {len(transcript_text)} chars... ---")
    
    try:
        # Invoke the chain
        result = chain.invoke({
            "transcript": transcript_text,
            "format_instructions": parser.get_format_instructions()
        })
        
        print("--- ✅ Analyst Agent: Extraction Successful ---")
        return result
        
    except Exception as e:
        print(f"--- ❌ Analyst Agent Error: {e}")
        # Return empty structure on failure to prevent worker crash
        return {"action_items": [], "decisions": [], "risks": []}