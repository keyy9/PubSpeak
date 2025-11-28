import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Eye, Smile, TrendingUp, AlertTriangle, Sparkles, Hand } from 'lucide-react';
import { AnalysisMetrics, EvaluationMode } from '../App';

interface FaceAnalysisPanelProps {
  metrics: AnalysisMetrics;
  isActive: boolean;
  evaluationMode: EvaluationMode;
}

export function FaceAnalysisPanel({ metrics, isActive, evaluationMode }: FaceAnalysisPanelProps) {
  const getMetricStatus = (value: number, inverse: boolean = false) => {
    const effectiveValue = inverse ? 100 - value : value;
    if (effectiveValue >= 75) return 'excellent';
    if (effectiveValue >= 50) return 'good';
    if (effectiveValue >= 25) return 'fair';
    return 'needs-improvement';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'fair': return 'text-yellow-600';
      case 'needs-improvement': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getProgressColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-500';
      case 'good': return 'bg-blue-500';
      case 'fair': return 'bg-yellow-500';
      case 'needs-improvement': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // Define metrics based on evaluation mode
  const getMetricsForMode = () => {
    if (evaluationMode === 'interview') {
      return [
        {
          key: 'eyeContact',
          label: 'Eye Contact',
          icon: Eye,
          value: metrics.eyeContact || 0,
          description: 'Direct camera focus',
          inverse: false,
          priority: 'high',
        },
        {
          key: 'facialExpressiveness',
          label: 'Facial Expression',
          icon: Sparkles,
          value: metrics.facialExpressiveness || 0,
          description: 'Expression clarity',
          inverse: false,
          priority: 'high',
        },
        {
          key: 'confidence',
          label: 'Confidence Level',
          icon: TrendingUp,
          value: metrics.confidence || 0,
          description: 'Confidence display',
          inverse: false,
          priority: 'medium',
        },
        {
          key: 'nervousness',
          label: 'Composure',
          icon: AlertTriangle,
          value: metrics.nervousness || 0,
          description: 'Calmness level',
          inverse: true,
          priority: 'medium',
        },
      ];
    } else {
      return [
        {
          key: 'gestureUse',
          label: 'Gesture Use',
          icon: Hand,
          value: metrics.gestureUse || 0,
          description: 'Hand movements',
          inverse: false,
          priority: 'high',
        },
        {
          key: 'facialExpressiveness',
          label: 'Facial Expressiveness',
          icon: Sparkles,
          value: metrics.facialExpressiveness || 0,
          description: 'Expression variety',
          inverse: false,
          priority: 'high',
        },
        {
          key: 'confidence',
          label: 'Confidence Level',
          icon: TrendingUp,
          value: metrics.confidence || 0,
          description: 'Stage presence',
          inverse: false,
          priority: 'medium',
        },
        {
          key: 'smilingFrequency',
          label: 'Positive Energy',
          icon: Smile,
          value: metrics.smilingFrequency || 0,
          description: 'Audience engagement',
          inverse: false,
          priority: 'medium',
        },
      ];
    }
  };

  const metricsConfig = getMetricsForMode();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Real-time Analysis</CardTitle>
        <CardDescription>
          {isActive 
            ? `${evaluationMode === 'interview' ? 'Interview' : 'Public Speaking'} mode - Live metrics` 
            : 'Start a session to see analysis'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {metricsConfig.map((metric) => {
          const status = getMetricStatus(metric.value, metric.inverse);
          const Icon = metric.icon;
          
          return (
            <div key={metric.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${getStatusColor(status)}`} />
                  <span className="text-sm">{metric.label}</span>
                  {metric.priority === 'high' && (
                    <Badge variant="secondary" className="text-xs px-1 py-0">Priority</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm ${getStatusColor(status)}`}>
                    {isActive ? `${metric.value}%` : '-'}
                  </span>
                </div>
              </div>
              <Progress 
                value={isActive ? metric.value : 0} 
                className="h-2"
                indicatorClassName={getProgressColor(status)}
              />
              <p className="text-xs text-gray-500">{metric.description}</p>
            </div>
          );
        })}

        {isActive && (
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm">Status</span>
              <Badge variant="default" className="bg-green-100 text-green-800">
                Analyzing
              </Badge>
            </div>
            <p className="text-xs text-gray-500">
              AI is analyzing your {evaluationMode === 'interview' ? 'expressions and eye contact' : 'gestures and expressiveness'} in real-time
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}