export interface TranscriptEntry {
  speaker: string;
  text: string;
  timestamp: string;
}

export interface SentimentPoint {
  segment: number;
  timeLabel: string;
  score: number; // 0-100, where 50 is neutral, 100 is very positive
}

export interface CoachingAnalysis {
  strengths: string[];
  missedOpportunities: string[];
}

export interface AnalysisResult {
  transcript: TranscriptEntry[];
  sentiment: SentimentPoint[];
  coaching: CoachingAnalysis;
  meetingMinutes: string;
  overallScore: number;
}
