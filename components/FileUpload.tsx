import React, { ChangeEvent, useState, useRef } from 'react';
import { CloudArrowUpIcon, MusicalNoteIcon, MicrophoneIcon, StopIcon } from '@heroicons/react/24/outline';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isProcessing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        // Create a File object from the Blob
        const file = new File([blob], `recording-${new Date().toISOString()}.webm`, { type: 'audio/webm' });
        onFileSelect(file);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please ensure permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-8">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-10 text-center">
        <div className="mx-auto w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-6">
          {isProcessing ? (
             <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
             </svg>
          ) : (
            <CloudArrowUpIcon className="w-8 h-8" />
          )}
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-2">Upload or Record Sales Call</h2>
        <p className="text-slate-500 mb-8">
          Upload an audio file or record directly to get AI-powered coaching insights.
        </p>

        {/* File Upload Button */}
        <div className="relative group mb-6">
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            disabled={isProcessing || isRecording}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
          />
          <button
            disabled={isProcessing || isRecording}
            className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 border-2
              ${isProcessing || isRecording
                ? 'bg-slate-50 border-slate-200 text-slate-400' 
                : 'bg-white border-indigo-100 text-indigo-600 hover:border-indigo-600 hover:bg-indigo-50'
              }`}
          >
            <MusicalNoteIcon className="w-5 h-5" />
            <span>Select Audio File</span>
          </button>
        </div>

        <div className="relative flex py-2 items-center mb-6">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink-0 mx-4 text-slate-400 text-xs uppercase tracking-widest font-medium">Or</span>
            <div className="flex-grow border-t border-slate-200"></div>
        </div>

        {/* Record Button */}
        <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
            className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg
              ${isProcessing 
                 ? 'bg-slate-100 text-slate-400 shadow-none'
                 : isRecording
                    ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse shadow-red-200'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 transform hover:-translate-y-0.5'
              }`}
        >
            {isRecording ? (
                <>
                    <StopIcon className="w-5 h-5" />
                    <span>Stop Recording</span>
                </>
            ) : (
                <>
                    <MicrophoneIcon className="w-5 h-5" />
                    <span>Record Microphone</span>
                </>
            )}
        </button>
        
        <p className="mt-6 text-xs text-slate-400">
          Supported formats: MP3, WAV, M4A, AAC. Max file size depends on your quota.
        </p>
      </div>
    </div>
  );
};