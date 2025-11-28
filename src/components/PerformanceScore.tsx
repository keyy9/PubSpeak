import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Trophy, TrendingUp, Target } from 'lucide-react';
import { AnalysisMetrics, EvaluationMode } from '../App';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { useState, useEffect } from 'react';

interface PerformanceScoreProps {
  metrics: AnalysisMetrics;
  overallScore: number;
  evaluationMode: EvaluationMode;
  showDetailedAnalytics?: boolean;
}

export function PerformanceScore({ metrics, overallScore, evaluationMode, showDetailedAnalytics = false }: PerformanceScoreProps) {
  const [historicalData, setHistoricalData] = useState<any[]>([]);

  useEffect(() => {
    if (overallScore > 0) {
      const timestamp = new Date().toLocaleTimeString();
      setHistoricalData(prev => {
        const newData = [...prev, {
          time: timestamp,
          score: overallScore,
          eyeContact: metrics.eyeContact,
          confidence: metrics.confidence,
          smiling: metrics.smilingFrequency,
        }];
        // Keep only last 20 data points
        return newData.slice(-20);
      });
    }
  }, [overallScore, metrics]);

  const getScoreGrade = (score: number) => {
    if (score >= 90) return { grade: 'A+', label: 'Outstanding', color: 'bg-green-500' };
    if (score >= 80) return { grade: 'A', label: 'Excellent', color: 'bg-green-400' };
    if (score >= 70) return { grade: 'B', label: 'Good', color: 'bg-blue-500' };
    if (score >= 60) return { grade: 'C', label: 'Fair', color: 'bg-yellow-500' };
    if (score >= 50) return { grade: 'D', label: 'Needs Work', color: 'bg-orange-500' };
    return { grade: 'F', label: 'Poor', color: 'bg-red-500' };
  };

  const scoreInfo = getScoreGrade(overallScore);

  // Create radar data based on evaluation mode
  const getRadarData = () => {
    if (evaluationMode === 'interview') {
      return [
        {
          subject: 'Eye Contact',
          score: metrics.eyeContact || 0,
          fullMark: 100,
        },
        {
          subject: 'Expression',
          score: metrics.facialExpressiveness || 0,
          fullMark: 100,
        },
        {
          subject: 'Confidence',
          score: metrics.confidence || 0,
          fullMark: 100,
        },
        {
          subject: 'Composure',
          score: 100 - (metrics.nervousness || 0),
          fullMark: 100,
        },
      ];
    } else {
      return [
        {
          subject: 'Gestures',
          score: metrics.gestureUse || 0,
          fullMark: 100,
        },
        {
          subject: 'Expressiveness',
          score: metrics.facialExpressiveness || 0,
          fullMark: 100,
        },
        {
          subject: 'Confidence',
          score: metrics.confidence || 0,
          fullMark: 100,
        },
        {
          subject: 'Energy',
          score: metrics.smilingFrequency || 0,
          fullMark: 100,
        },
      ];
    }
  };

  const radarData = getRadarData();

  // Get key metrics based on mode
  const getKeyMetrics = () => {
    if (evaluationMode === 'interview') {
      return [
        { label: 'Eye Contact', value: metrics.eyeContact || 0 },
        { label: 'Expression', value: metrics.facialExpressiveness || 0 },
      ];
    } else {
      return [
        { label: 'Gestures', value: metrics.gestureUse || 0 },
        { label: 'Expressiveness', value: metrics.facialExpressiveness || 0 },
      ];
    }
  };

  const keyMetrics = getKeyMetrics();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Performance Score
          </CardTitle>
          <CardDescription>Overall evaluation based on DSS analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-end gap-3 mb-3">
                <div className="text-6xl text-gray-900">{overallScore}</div>
                <div className="pb-2">
                  <Badge className={`${scoreInfo.color} text-white mb-1`}>
                    {scoreInfo.grade}
                  </Badge>
                  <p className="text-sm text-gray-600">{scoreInfo.label}</p>
                </div>
              </div>
              <Progress value={overallScore} className="h-3" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            {keyMetrics.map((metric, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center gap-2">
                  {index === 0 ? <Target className="w-4 h-4 text-blue-600" /> : <TrendingUp className="w-4 h-4 text-green-600" />}
                  <span className="text-sm text-gray-600">{metric.label}</span>
                </div>
                <div className="text-2xl">{metric.value}%</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {showDetailedAnalytics && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Performance Radar</CardTitle>
              <CardDescription>Multi-dimensional skill assessment</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar name="Your Score" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {historicalData.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Score Trend</CardTitle>
                <CardDescription>Performance over time during this session</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={historicalData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="score" stroke="#8b5cf6" name="Overall Score" strokeWidth={2} />
                    <Line type="monotone" dataKey="eyeContact" stroke="#3b82f6" name="Eye Contact" />
                    <Line type="monotone" dataKey="confidence" stroke="#10b981" name="Confidence" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}