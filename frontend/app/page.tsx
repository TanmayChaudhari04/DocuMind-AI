import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Shield, Zap } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>
                        <span className="text-xl font-bold text-slate-900">DocuMind</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/login">
                            <Button variant="ghost">Log in</Button>
                        </Link>
                        <Link href="/signup">
                            <Button>Get Started</Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative overflow-hidden pt-16 pb-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-3xl mx-auto">
                        <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-6 leading-tight">
                            Turn Meeting Audio into <span className="text-blue-600">Structured Business Data</span>
                        </h1>
                        <p className="text-xl text-slate-600 mb-10">
                            DocuMind is an autonomous AI agent that listens to your meetings, extracts rigorous insights (Action Items, Decisions, Risks), and stores them in your database.
                        </p>
                        <div className="flex items-center justify-center gap-4">
                            <Link href="/signup">
                                <Button size="lg" className="h-12 px-8 text-lg">
                                    Start Analyzing Free <ArrowRight className="ml-2 w-5 h-5" />
                                </Button>
                            </Link>
                            <Link href="#how-it-works">
                                <Button variant="outline" size="lg" className="h-12 px-8 text-lg">
                                    How it Works
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Grid */}
            <div className="bg-slate-50 py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-3 gap-12">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                                <Zap className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">Lightning-Fast AI</h3>
                            <p className="text-slate-600">
                                Powered by Groq's Whisper API and Llama 3.1 for instant transcription and analysis. Process 10-minute meetings in under 60 seconds.
                            </p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-6">
                                <CheckCircle className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">Structured Extraction</h3>
                            <p className="text-slate-600">
                                Forget fuzzy summaries. We extract strict JSON data for Action Items, Decisions, and Risks, validated by Pydantic.
                            </p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-6">
                                <Shield className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">Enterprise Ready</h3>
                            <p className="text-slate-600">
                                Built on a distributed architecture with Docker, Celery, and Redis for high availability and scalability.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* How it Works Section */}
            <div id="how-it-works" className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-slate-900 mb-4">How DocuMind Works</h2>
                        <p className="text-xl text-slate-600">Three simple steps to transform your meetings into actionable data</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6">1</div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">Upload Recording</h3>
                            <p className="text-slate-600">Upload your meeting audio or video file (MP3, WAV, MP4 supported)</p>
                        </div>
                        <div className="text-center">
                            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6">2</div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">AI Processing</h3>
                            <p className="text-slate-600">Groq's AI transcribes and Llama 3.1 analyzes to extract Action Items, Decisions, and Risks</p>
                        </div>
                        <div className="text-center">
                            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6">3</div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">View Insights</h3>
                            <p className="text-slate-600">Get structured, searchable data with timestamps ready for your workflow</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-100 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    <p className="text-slate-500">© 2025 DocuMind AI. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link href="#" className="text-slate-500 hover:text-slate-900">Privacy</Link>
                        <Link href="#" className="text-slate-500 hover:text-slate-900">Terms</Link>
                        <Link href="#" className="text-slate-500 hover:text-slate-900">Contact</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
