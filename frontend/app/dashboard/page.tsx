"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Upload, FileAudio, CheckCircle, Clock, AlertCircle, LogOut, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { uploadMeeting, getMeetings, deleteMeeting, Meeting } from "@/lib/api";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  const { user, loading, logout } = useAuth();
  const router = useRouter();

  // Fetch meetings on load
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      fetchMeetings();
      const interval = setInterval(fetchMeetings, 5000); // Poll every 5s for updates
      return () => clearInterval(interval);
    }
  }, [user, loading, router]);

  const fetchMeetings = async () => {
    try {
      const data = await getMeetings();
      setMeetings(data);
    } catch (error) {
      console.error("Failed to fetch meetings", error);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return null; // Will redirect
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      await uploadMeeting(file);
      await fetchMeetings(); // Refresh list
      setFile(null);
      alert("Upload started! The AI is processing in the background.");
    } catch (error) {
      alert("Upload failed. Check console.");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (meetingId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (confirm("Are you sure you want to delete this meeting?")) {
      try {
        await deleteMeeting(meetingId);
        await fetchMeetings(); // Refresh list
      } catch (error) {
        console.error("Failed to delete meeting", error);
        alert("Failed to delete meeting. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">DocuMind</h1>
            <p className="text-slate-500">AI-Powered Meeting Intelligence Agent</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">Hello, {user?.displayName}</span>
            <Button variant="outline" size="sm" onClick={() => router.push('/')}>
              <LogOut className="w-4 h-4 mr-2" />
              Exit
            </Button>
          </div>
        </div>

        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>New Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center hover:bg-slate-50 transition-colors">
              <input
                type="file"
                id="file-upload"
                className="hidden"
                accept="audio/*,video/*"
                onChange={handleFileChange}
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                <Upload className="h-8 w-8 text-slate-400" />
                <span className="text-sm text-slate-600">
                  {file ? file.name : "Click to upload meeting audio (MP3, WAV, MP4)"}
                </span>
              </label>
            </div>
            <Button
              className="w-full"
              onClick={handleUpload}
              disabled={!file || uploading}
            >
              {uploading ? "Uploading..." : "Start Analysis"}
            </Button>
          </CardContent>
        </Card>

        {/* Meeting List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-800">Recent Meetings</h2>
          {meetings.map((meeting) => (
            <Card
              key={meeting.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push(`/dashboard/meeting/${meeting.id}`)}
            >
              <CardContent className="flex items-center justify-between p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-50 rounded-full">
                    <FileAudio className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900">
                      {meeting.title || `Meeting ${meeting.id.slice(0, 8)}`}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {new Date(meeting.start_time).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {meeting.status === 'completed' && (
                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                      <CheckCircle className="w-3 h-3 mr-1" /> Ready
                    </Badge>
                  )}
                  {meeting.status === 'processing' && (
                    <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
                      <Clock className="w-3 h-3 mr-1" /> Processing
                    </Badge>
                  )}
                  {meeting.status === 'failed' && (
                    <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
                      <AlertCircle className="w-3 h-3 mr-1" /> Failed
                    </Badge>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleDelete(meeting.id, e)}
                    className="hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {meetings.length === 0 && (
            <div className="text-center text-slate-400 py-12">
              No meetings processed yet. Upload one to get started.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}