import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Lightbulb, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';
import { AnalysisMetrics, EvaluationMode } from '../App';

interface RecommendationsPanelProps {
  metrics: AnalysisMetrics;
  evaluationMode: EvaluationMode;
}

interface Recommendation {
  type: 'strength' | 'improvement' | 'critical';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

export function RecommendationsPanel({ metrics, evaluationMode }: RecommendationsPanelProps) {
  const generateRecommendations = (): Recommendation[] => {
    const recommendations: Recommendation[] = [];

    if (evaluationMode === 'interview') {
      // Interview Mode Recommendations
      
      // Eye Contact - High Priority for Interviews
      if (metrics.eyeContact < 60) {
        recommendations.push({
          type: 'critical',
          title: 'Critical: Improve Eye Contact',
          description: 'In interviews, strong eye contact is essential. Look directly at the camera 70-80% of the time to show confidence and engagement.',
          priority: 'high',
        });
      } else if (metrics.eyeContact < 75) {
        recommendations.push({
          type: 'improvement',
          title: 'Strengthen Eye Contact',
          description: 'Good progress! Maintain camera focus for longer periods. Brief glances away are natural, but return quickly.',
          priority: 'medium',
        });
      } else {
        recommendations.push({
          type: 'strength',
          title: 'Excellent Eye Contact',
          description: 'Your eye contact demonstrates professionalism and attentiveness - key for interview success.',
          priority: 'low',
        });
      }

      // Facial Expression
      const expressiveness = metrics.facialExpressiveness || 0;
      if (expressiveness < 50) {
        recommendations.push({
          type: 'critical',
          title: 'Enhance Facial Expressions',
          description: 'Your expressions appear flat. Show genuine interest through subtle expressions like raised eyebrows when listening, slight nods.',
          priority: 'high',
        });
      } else if (expressiveness < 70) {
        recommendations.push({
          type: 'improvement',
          title: 'Vary Your Expressions',
          description: 'Good baseline. Practice showing interest, understanding, and enthusiasm through controlled facial expressions.',
          priority: 'medium',
        });
      } else {
        recommendations.push({
          type: 'strength',
          title: 'Professional Expression Control',
          description: 'Your facial expressions are appropriate and engaging for an interview setting.',
          priority: 'low',
        });
      }

      // Nervousness
      if (metrics.nervousness > 50) {
        recommendations.push({
          type: 'critical',
          title: 'Manage Interview Nerves',
          description: 'Take slow breaths before responding. Pause to collect thoughts. Remember: slight nervousness is normal and can be positive.',
          priority: 'high',
        });
      } else if (metrics.nervousness > 30) {
        recommendations.push({
          type: 'improvement',
          title: 'Maintain Composure',
          description: 'Showing some nervousness. Focus on grounding techniques: feel your feet on the floor, slow your breathing.',
          priority: 'medium',
        });
      }

    } else {
      // Public Speaking Mode Recommendations
      
      // Gesture Use - High Priority for Public Speaking
      const gestureUse = metrics.gestureUse || 0;
      if (gestureUse < 50) {
        recommendations.push({
          type: 'critical',
          title: 'Use More Gestures',
          description: 'For public speaking, gestures enhance your message. Use open hand movements, point to emphasize, and move with purpose.',
          priority: 'high',
        });
      } else if (gestureUse < 70) {
        recommendations.push({
          type: 'improvement',
          title: 'Expand Gesture Repertoire',
          description: 'Good start! Vary your gestures - use different levels (high/low), vary speed, and ensure they match your message.',
          priority: 'medium',
        });
      } else {
        recommendations.push({
          type: 'strength',
          title: 'Dynamic Gesture Use',
          description: 'Your gestures effectively enhance your presentation and maintain audience engagement.',
          priority: 'low',
        });
      }

      // Facial Expressiveness
      const expressiveness = metrics.facialExpressiveness || 0;
      if (expressiveness < 55) {
        recommendations.push({
          type: 'critical',
          title: 'Increase Expressiveness',
          description: 'As a speaker/MC, your face must convey energy! Practice exaggerating expressions slightly - what feels big looks natural on stage.',
          priority: 'high',
        });
      } else if (expressiveness < 75) {
        recommendations.push({
          type: 'improvement',
          title: 'Enhance Expression Range',
          description: 'You\'re showing expression! Now vary it more - surprise, excitement, thoughtfulness. Let your face tell the story.',
          priority: 'medium',
        });
      } else {
        recommendations.push({
          type: 'strength',
          title: 'Engaging Expressiveness',
          description: 'Your facial expressiveness keeps the audience engaged and conveys enthusiasm effectively.',
          priority: 'low',
        });
      }

      // Positive Energy / Smiling
      if (metrics.smilingFrequency < 45) {
        recommendations.push({
          type: 'improvement',
          title: 'Project More Positive Energy',
          description: 'Smile more! As an MC/speaker, your positive energy is contagious. Find genuine moments of enthusiasm to share.',
          priority: 'medium',
        });
      } else if (metrics.smilingFrequency > 85) {
        recommendations.push({
          type: 'improvement',
          title: 'Balance Your Energy',
          description: 'Great enthusiasm! Just ensure smiles feel natural and match your content. Vary your expressions for authenticity.',
          priority: 'low',
        });
      } else {
        recommendations.push({
          type: 'strength',
          title: 'Perfect Energy Balance',
          description: 'Your positive energy is infectious while remaining authentic and appropriate.',
          priority: 'low',
        });
      }
    }

    // Confidence - Important for Both Modes
    if (metrics.confidence < 55) {
      recommendations.push({
        type: 'critical',
        title: 'Build Confidence',
        description: evaluationMode === 'interview' 
          ? 'Stand/sit tall, relax shoulders. Remember your qualifications. Confidence comes from preparation.'
          : 'Own the space! Practice your material until it\'s second nature. Confidence grows with preparation and repetition.',
        priority: 'high',
      });
    } else if (metrics.confidence < 75) {
      recommendations.push({
        type: 'improvement',
        title: 'Strengthen Your Presence',
        description: 'You\'re showing confidence! Keep building by recording practice sessions and celebrating small wins.',
        priority: 'medium',
      });
    } else {
      recommendations.push({
        type: 'strength',
        title: 'Strong Confident Presence',
        description: 'Your confidence shines through. This puts your audience at ease and enhances credibility.',
        priority: 'low',
      });
    }

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  };

  const recommendations = generateRecommendations();
  const criticalCount = recommendations.filter(r => r.type === 'critical').length;
  const improvementCount = recommendations.filter(r => r.type === 'improvement').length;
  const strengthCount = recommendations.filter(r => r.type === 'strength').length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'strength': return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'improvement': return <TrendingUp className="w-5 h-5 text-blue-600" />;
      case 'critical': return <AlertCircle className="w-5 h-5 text-red-600" />;
      default: return <Lightbulb className="w-5 h-5" />;
    }
  };

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'strength': return 'default';
      case 'improvement': return 'secondary';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-yellow-500" />
          DSS Recommendations
        </CardTitle>
        <CardDescription>AI-powered insights for improvement</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary */}
        <div className="flex gap-2 flex-wrap pb-4 border-b">
          {strengthCount > 0 && (
            <Badge variant="default" className="bg-green-100 text-green-800">
              {strengthCount} Strength{strengthCount > 1 ? 's' : ''}
            </Badge>
          )}
          {improvementCount > 0 && (
            <Badge variant="secondary">
              {improvementCount} Area{improvementCount > 1 ? 's' : ''} to Improve
            </Badge>
          )}
          {criticalCount > 0 && (
            <Badge variant="destructive">
              {criticalCount} Critical Issue{criticalCount > 1 ? 's' : ''}
            </Badge>
          )}
        </div>

        {/* Recommendations List */}
        <div className="space-y-3">
          {recommendations.map((rec, index) => (
            <Alert key={index} variant={rec.type === 'critical' ? 'destructive' : 'default'}>
              <div className="flex items-start gap-3">
                {getIcon(rec.type)}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{rec.title}</span>
                    <Badge variant={getBadgeVariant(rec.type)} className="text-xs">
                      {rec.priority}
                    </Badge>
                  </div>
                  <AlertDescription className="text-xs">
                    {rec.description}
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          ))}
        </div>

        {/* Quick Tips */}
        <div className="pt-4 border-t">
          <h4 className="text-sm mb-2">Quick Practice Tips</h4>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Practice in front of a mirror to become aware of your expressions</li>
            <li>• Record yourself to identify patterns you may not notice</li>
            <li>• Focus on one improvement area at a time</li>
            <li>• Regular practice sessions lead to better muscle memory</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}