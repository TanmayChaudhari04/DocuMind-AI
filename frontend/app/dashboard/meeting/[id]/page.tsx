"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, CheckCircle, AlertTriangle, Gavel, FileText } from "lucide-react";
import { getMeetingDetails, MeetingDetails } from "@/lib/api";

export default function MeetingDetailsPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user, loading } = useAuth();
    const [meeting, setMeeting] = useState<MeetingDetails | null>(null);
    const [loadingDetails, setLoadingDetails] = useState(true);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
            return;
        }
        if (user && id) {
            fetchDetails();
        }
    }, [user, loading, id, router]);

    const fetchDetails = async () => {
        try {
            const data = await getMeetingDetails(id as string);
            setMeeting(data);
        } catch (error) {
            console.error("Failed to fetch meeting details", error);
        } finally {
            setLoadingDetails(false);
        }
    };

    if (loading || loadingDetails) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (!meeting) {
        return <div className="min-h-screen flex items-center justify-center">Meeting not found</div>;
    }

    const actionItems = meeting.insights.filter(i => i.insight_type === 'action_item');
    const decisions = meeting.insights.filter(i => i.insight_type === 'decision');
    const risks = meeting.insights.filter(i => i.insight_type === 'risk');

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{meeting.title || "Meeting Details"}</h1>
                        <p className="text-slate-500 text-sm">ID: {meeting.id}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Transcript */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="h-[calc(100vh-200px)]">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-slate-500" />
                                    Transcript
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="h-full overflow-y-auto pb-20">
                                <p className="text-slate-600 whitespace-pre-wrap text-sm leading-relaxed">
                                    {meeting.transcript || "No transcript available."}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Insights */}
                    <div className="lg:col-span-2 space-y-6">
                        <Tabs defaultValue="actions" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="actions">Action Items ({actionItems.length})</TabsTrigger>
                                <TabsTrigger value="decisions">Decisions ({decisions.length})</TabsTrigger>
                                <TabsTrigger value="risks">Risks ({risks.length})</TabsTrigger>
                            </TabsList>

                            <TabsContent value="actions" className="space-y-4 mt-4">
                                {actionItems.map((item, idx) => (
                                    <Card key={idx}>
                                        <CardContent className="p-4 flex gap-3">
                                            <CheckCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-slate-900 font-medium">{item.content}</p>
                                                {item.meta_data?.owner && (
                                                    <p className="text-xs text-slate-500 mt-1">Owner: {item.meta_data.owner}</p>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                                {actionItems.length === 0 && <p className="text-slate-400 text-center py-8">No action items detected.</p>}
                            </TabsContent>

                            <TabsContent value="decisions" className="space-y-4 mt-4">
                                {decisions.map((item, idx) => (
                                    <Card key={idx}>
                                        <CardContent className="p-4 flex gap-3">
                                            <Gavel className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-slate-900 font-medium">{item.content}</p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                                {decisions.length === 0 && <p className="text-slate-400 text-center py-8">No decisions detected.</p>}
                            </TabsContent>

                            <TabsContent value="risks" className="space-y-4 mt-4">
                                {risks.map((item, idx) => (
                                    <Card key={idx}>
                                        <CardContent className="p-4 flex gap-3">
                                            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-slate-900 font-medium">{item.content}</p>
                                                {item.meta_data?.severity && (
                                                    <p className="text-xs text-red-600 mt-1 font-semibold">Severity: {item.meta_data.severity}</p>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                                {risks.length === 0 && <p className="text-slate-400 text-center py-8">No risks detected.</p>}
                            </TabsContent>
                        </Tabs>
                    </div>

                </div>
            </div>
        </div>
    );
}
