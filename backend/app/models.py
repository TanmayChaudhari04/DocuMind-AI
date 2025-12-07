from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import JSONB 
from .database import Base
from datetime import datetime

class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True, nullable=True)
    start_time = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="processing") 
    transcript_text = Column(Text, nullable=True)

    # One relationship for ALL insights (Actions, Decisions, Risks)
    insights = relationship("MeetingInsight", back_populates="meeting")

class MeetingInsight(Base):
    """
    Flexible table for any type of extraction.
    This is 'Engineering Wisdom': Don't hardcode tables for unstructured data.
    """
    __tablename__ = "meeting_insights"

    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(String, ForeignKey("meetings.id"))
    
    # Type: 'action_item', 'decision', 'risk'
    insight_type = Column(String, index=True) 
    
    # The actual text: "Deploy the login page"
    content = Column(Text)
    
    # Flexible metadata: {"owner": "Mike", "priority": "High", "confidence": 0.9}
    meta_data = Column(JSONB, nullable=True) 

    meeting = relationship("Meeting", back_populates="insights")