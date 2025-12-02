import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Transcript } from './components/Transcript';
import { SentimentChart } from './components/SentimentChart';
import { CoachingCard } from './components/CoachingCard';
import { MeetingMinutes } from './components/MeetingMinutes';
import { analyzeAudio } from './services/geminiService';
import { AnalysisResult } from './types';
import { ArrowLeftIcon, SignalSlashIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';

function App() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Analysis Options State
  const [showCoaching, setShowCoaching] = useState(true);
  const [showMinutes, setShowMinutes] = useState(true);

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const data = await analyzeAudio(file);
      setResult(data);
    } catch (err) {
      setError("Failed to analyze audio. Please try again. Ensure your API key is valid and the file is a supported audio format.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  // Helper to check if the result indicates no conversation
  const isNoConversation = result && result.transcript.length === 0 && result.overallScore === 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-600 p-2 rounded-lg">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
             </div>
             <h1 className="text-xl font-bold text-slate-900 tracking-tight">SalesIQ</h1>
          </div>
          {result && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Analyze New Call
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!result ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Turn Sales Calls into Revenue Science</h1>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                    Upload your sales recordings. Our Gemini-powered AI will transcribe, analyze sentiment, and provide actionable coaching advice in seconds.
                </p>
            </div>
            
            <FileUpload onFileSelect={handleFileSelect} isProcessing={isProcessing} />

            {/* Analysis Options Toggles */}
            <div className="mt-8 bg-white p-6 rounded-xl border border-slate-200 shadow-sm w-full max-w-xl">
                <div className="flex items-center gap-2 mb-4 text-slate-800 font-semibold border-b border-slate-100 pb-2">
                    <AdjustmentsHorizontalIcon className="w-5 h-5 text-indigo-600" />
                    <h3>Analysis View Options</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${showCoaching ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                        <input 
                            type="checkbox" 
                            checked={showCoaching} 
                            onChange={(e) => setShowCoaching(e.target.checked)}
                            className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                        />
                        <span className="ml-3 text-sm font-medium text-slate-700">Show Coaching Summary</span>
                    </label>

                    <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${showMinutes ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                        <input 
                            type="checkbox" 
                            checked={showMinutes} 
                            onChange={(e) => setShowMinutes(e.target.checked)}
                            className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                        />
                        <span className="ml-3 text-sm font-medium text-slate-700">Show Meeting Minutes</span>
                    </label>
                </div>
            </div>
            
            {error && (
              <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-lg max-w-md text-center border border-red-100">
                {error}
              </div>
            )}
          </div>
        ) : isNoConversation ? (
          <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
             <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 text-slate-400">
                <SignalSlashIcon className="w-12 h-12" />
             </div>
             <h2 className="text-2xl font-bold text-slate-900 mb-2">No Conversation Detected</h2>
             <p className="text-slate-500 max-w-md text-center mb-8">
                We processed the audio but couldn't detect any clear dialogue. This might be due to silence, background noise, or a file error.
             </p>
             <button 
               onClick={reset}
               className="bg-white border border-slate-300 text-slate-700 font-semibold py-2 px-6 rounded-lg hover:bg-slate-50 transition-colors"
             >
               Try Another File
             </button>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            {/* Top Row: Sentiment Graph */}
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
               <div className="mb-4">
                  <h2 className="text-lg font-bold text-slate-900">Engagement Sentiment Graph</h2>
                  <p className="text-sm text-slate-500">Emotional tone analysis tracked throughout the duration of the call</p>
               </div>
               <SentimentChart data={result.sentiment} />
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Transcript */}
              {/* If right column items are hidden, expand transcript to full width */}
              <div className={(!showCoaching && !showMinutes) ? "lg:col-span-12" : "lg:col-span-5"}>
                <Transcript transcript={result.transcript} />
              </div>

              {/* Right Column: Coaching & Minutes */}
              {(showCoaching || showMinutes) && (
                <div className="lg:col-span-7 space-y-8">
                   {/* Coaching Cards */}
                   {showCoaching && (
                       <CoachingCard analysis={result.coaching} score={result.overallScore} />
                   )}
                   
                   {/* Meeting Minutes */}
                   {showMinutes && (
                       <div className="h-[400px]">
                          <MeetingMinutes minutes={result.meetingMinutes} />
                       </div>
                   )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;