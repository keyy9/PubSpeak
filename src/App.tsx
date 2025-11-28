import { useState } from 'react';
import { WebcamCapture } from './components/WebcamCapture';
import { FaceAnalysisPanel } from './components/FaceAnalysisPanel';
import { PerformanceScore } from './components/PerformanceScore';
import { RecommendationsPanel } from './components/RecommendationsPanel';
import { SessionHistory } from './components/SessionHistory';
import { ModeSelector } from './components/ModeSelector';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Video, BarChart3, History } from 'lucide-react';

export interface AnalysisMetrics {
  eyeContact: number;
  confidence: number;
  smilingFrequency: number;
  nervousness: number;
  gestureUse?: number;
  facialExpressiveness?: number;
}

export interface SessionData {
  id: string;
  date: Date;
  duration: number;
  overallScore: number;
  metrics: AnalysisMetrics;
  mode: EvaluationMode;
}

export type EvaluationMode = 'interview' | 'public-speaking';

export default function App() {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [evaluationMode, setEvaluationMode] = useState<EvaluationMode>('interview');
  const [currentMetrics, setCurrentMetrics] = useState<AnalysisMetrics>({
    eyeContact: 0,
    confidence: 0,
    smilingFrequency: 0,
    nervousness: 0,
    gestureUse: 0,
    facialExpressiveness: 0,
  });
  const [sessionHistory, setSessionHistory] = useState<SessionData[]>([]);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

  const handleStartSession = () => {
    setIsSessionActive(true);
    setSessionStartTime(new Date());
    setCurrentMetrics({
      eyeContact: 0,
      confidence: 0,
      smilingFrequency: 0,
      nervousness: 0,
      gestureUse: 0,
      facialExpressiveness: 0,
    });
  };

  const handleStopSession = () => {
    if (sessionStartTime) {
      const duration = Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000);
      const overallScore = calculateOverallScore(currentMetrics, evaluationMode);
      
      const newSession: SessionData = {
        id: Date.now().toString(),
        date: new Date(),
        duration,
        overallScore,
        metrics: currentMetrics,
        mode: evaluationMode,
      };
      
      setSessionHistory([newSession, ...sessionHistory]);
    }
    
    setIsSessionActive(false);
    setSessionStartTime(null);
  };

  const calculateOverallScore = (metrics: AnalysisMetrics, mode: EvaluationMode): number => {
    const { eyeContact, confidence, smilingFrequency, nervousness, gestureUse = 0, facialExpressiveness = 0 } = metrics;
    
    let score = 0;
    
    if (mode === 'interview') {
      // Interview mode: Heavy focus on eye contact (40%) and expression (30%), confidence (20%), nervousness (10%)
      score = (eyeContact * 0.4) + (facialExpressiveness * 0.3) + (confidence * 0.2) + ((100 - nervousness) * 0.1);
    } else {
      // Public Speaking/MC mode: Focus on gestures (35%), facial expressiveness (25%), confidence (25%), smiling (15%)
      score = (gestureUse * 0.35) + (facialExpressiveness * 0.25) + (confidence * 0.25) + (smilingFrequency * 0.15);
    }
    
    return Math.round(score);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            AI Stage Performance Evaluator
          </h1>
          <p className="text-gray-600">
            Analyze your public speaking, pitching, and presentation skills with AI-powered insights
          </p>
        </div>

        <Tabs defaultValue="practice" className="space-y-6">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
            <TabsTrigger value="practice">
              <Video className="w-4 h-4 mr-2" />
              Practice
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="w-4 h-4 mr-2" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="practice" className="space-y-6">
            {/* Mode Selector */}
            <ModeSelector 
              selectedMode={evaluationMode}
              onModeChange={setEvaluationMode}
              disabled={isSessionActive}
            />

            {/* Session Controls */}
            <div className="flex justify-center gap-4">
              {!isSessionActive ? (
                <Button onClick={handleStartSession} size="lg" className="px-8">
                  Start Practice Session
                </Button>
              ) : (
                <Button onClick={handleStopSession} size="lg" variant="destructive" className="px-8">
                  Stop Session
                </Button>
              )}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Webcam Feed */}
              <div className="lg:col-span-2">
                <WebcamCapture 
                  isActive={isSessionActive}
                  evaluationMode={evaluationMode}
                  onMetricsUpdate={setCurrentMetrics}
                />
              </div>

              {/* Real-time Analysis */}
              <div className="space-y-6">
                <FaceAnalysisPanel 
                  metrics={currentMetrics} 
                  isActive={isSessionActive}
                  evaluationMode={evaluationMode}
                />
              </div>
            </div>

            {/* Performance Score and Recommendations */}
            {isSessionActive && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PerformanceScore 
                  metrics={currentMetrics}
                  overallScore={calculateOverallScore(currentMetrics, evaluationMode)}
                  evaluationMode={evaluationMode}
                />
                <RecommendationsPanel 
                  metrics={currentMetrics}
                  evaluationMode={evaluationMode}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="analytics">
            <PerformanceScore 
              metrics={currentMetrics}
              overallScore={calculateOverallScore(currentMetrics, evaluationMode)}
              evaluationMode={evaluationMode}
              showDetailedAnalytics={true}
            />
          </TabsContent>

          <TabsContent value="history">
            <SessionHistory sessions={sessionHistory} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}