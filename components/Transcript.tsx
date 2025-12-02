import React, { useState } from 'react';
import { TranscriptEntry } from '../types';
import { ArrowDownTrayIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface TranscriptProps {
  transcript: TranscriptEntry[];
}

export const Transcript: React.FC<TranscriptProps> = ({ transcript }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleDownload = () => {
    const content = transcript.map(t => `[${t.timestamp}] ${t.speaker}: ${t.text}`).join('\n\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'call_transcript.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredTranscript = transcript.filter(entry => 
    entry.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
    entry.speaker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 rounded-t-xl space-y-3 sm:space-y-0 sm:flex justify-between items-center">
        <h3 className="font-semibold text-slate-800">Call Transcript</h3>
        
        <div className="flex items-center gap-2">
            {/* Search Bar */}
            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-4 w-4 text-slate-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search text..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-8 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 w-full sm:w-48 transition-all"
                />
                {searchQuery && (
                    <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 hover:text-slate-600"
                    >
                        <XMarkIcon className="h-4 w-4" />
                    </button>
                )}
            </div>

            <div className="h-6 w-px bg-slate-200 mx-1"></div>

            <button 
            onClick={handleDownload}
            className="text-slate-500 hover:text-indigo-600 transition-colors p-1 rounded-md hover:bg-slate-100"
            title="Download Transcript"
            >
            <ArrowDownTrayIcon className="w-5 h-5" />
            </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {filteredTranscript.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm">
             {searchQuery ? (
                 <>
                    <MagnifyingGlassIcon className="w-8 h-8 mb-2 opacity-50" />
                    <span>No matches found for "{searchQuery}"</span>
                 </>
             ) : (
                 <span className="italic">No transcript available</span>
             )}
          </div>
        ) : (
          filteredTranscript.map((entry, index) => {
            // Attempt to detect role from speaker string for styling
            const isRep = entry.speaker.toLowerCase().includes('rep') || 
                          entry.speaker.toLowerCase().includes('sales') ||
                          entry.speaker.toLowerCase().includes('agent');
            
            // Simple highlight logic for search terms
            const renderText = () => {
                if (!searchQuery) return entry.text;
                
                const parts = entry.text.split(new RegExp(`(${searchQuery})`, 'gi'));
                return parts.map((part, i) => 
                    part.toLowerCase() === searchQuery.toLowerCase() ? (
                        <mark key={i} className="bg-yellow-200 text-slate-900 rounded-sm px-0.5">{part}</mark>
                    ) : (
                        part
                    )
                );
            };

            return (
              <div key={index} className={`flex gap-4 ${isRep ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-xs sm:text-sm font-bold shadow-sm ${isRep ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {entry.speaker.substring(0, 2).toUpperCase()}
                </div>
                <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${isRep ? 'bg-indigo-50 text-slate-800 rounded-tr-none border border-indigo-100' : 'bg-white border border-slate-200 text-slate-600 rounded-tl-none'}`}>
                   <div className="flex justify-between items-center mb-1 gap-4">
                      <span className={`text-xs font-bold ${isRep ? 'text-indigo-700' : 'text-slate-600'}`}>{entry.speaker}</span>
                      <span className="text-xs text-slate-400 font-medium">{entry.timestamp}</span>
                   </div>
                   <p className="leading-relaxed whitespace-pre-wrap">{renderText()}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};