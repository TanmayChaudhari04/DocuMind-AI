import axios from 'axios';

// Connect to the backend (running on localhost:8000 via Docker mapping)
const API_URL = 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_URL,
});

export interface Meeting {
  id: string;
  title: string;
  status: 'processing' | 'completed' | 'failed';
  start_time: string;
}

export const uploadMeeting = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/meetings/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export interface Insight {
  insight_type: 'action_item' | 'decision' | 'risk';
  content: string;
  meta_data: any;
}

export interface MeetingDetails extends Meeting {
  transcript: string;
  insights: Insight[];
}

export const getMeetings = async (): Promise<Meeting[]> => {
  const response = await api.get('/meetings');
  return response.data;
};

export const getMeetingDetails = async (id: string): Promise<MeetingDetails> => {
  const response = await api.get(`/meetings/${id}`);
  return response.data;
};

export const deleteMeeting = async (id: string): Promise<void> => {
  await api.delete(`/meetings/${id}`);
};