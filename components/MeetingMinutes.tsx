import React from 'react';
import { DocumentTextIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';

interface MeetingMinutesProps {
  minutes: string;
}

export const MeetingMinutes: React.FC<MeetingMinutesProps> = ({ minutes }) => {
  const handleDownload = () => {
    const blob = new Blob([minutes], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meeting_minutes.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-full flex flex-col">
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 rounded-t-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
            <DocumentTextIcon className="w-5 h-5 text-indigo-600" />
            <h3 className="font-semibold text-slate-800">Meeting Minutes</h3>
        </div>
        <button 
          onClick={handleDownload}
          className="text-slate-500 hover:text-indigo-600 transition-colors p-1"
          title="Download Minutes"
        >
          <ArrowDownTrayIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 prose prose-indigo prose-sm max-w-none text-slate-600 flex-1 overflow-y-auto custom-scrollbar">
        <ReactMarkdown>{minutes}</ReactMarkdown>
      </div>
    </div>
  );
};