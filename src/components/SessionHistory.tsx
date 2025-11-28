import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, Clock, TrendingUp, Eye, Smile, AlertTriangle, Hand, Sparkles } from 'lucide-react';
import { SessionData } from '../App';

interface SessionHistoryProps {
  sessions: SessionData[];
}

export function SessionHistory({ sessions }: SessionHistoryProps) {
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-blue-600 bg-blue-50';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreGrade = (score: number): string => {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 50) return 'D';
    return 'F';
  };

  const calculateAverageScore = (): number => {
    if (sessions.length === 0) return 0;
    const sum = sessions.reduce((acc, session) => acc + session.overallScore, 0);
    return Math.round(sum / sessions.length);
  };

  const averageScore = calculateAverageScore();

  return (
    <div className="space-y-6">
      {sessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
            <CardDescription>Your overall performance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-3xl mb-1">{sessions.length}</div>
                <div className="text-sm text-gray-600">Total Sessions</div>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-1">{averageScore}</div>
                <div className="text-sm text-gray-600">Avg. Score</div>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-1">
                  {sessions.length > 0 ? getScoreGrade(sessions[0].overallScore) : '-'}
                </div>
                <div className="text-sm text-gray-600">Latest Grade</div>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-1">
                  {sessions.length > 1 
                    ? (sessions[0].overallScore > sessions[1].overallScore ? '+' : '') + 
                      (sessions[0].overallScore - sessions[1].overallScore)
                    : '-'}
                </div>
                <div className="text-sm text-gray-600">Change</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Practice History</CardTitle>
          <CardDescription>
            {sessions.length === 0 
              ? 'No sessions yet. Start practicing to see your history!' 
              : `${sessions.length} session${sessions.length > 1 ? 's' : ''} completed`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <div className="text-center py-12">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No practice sessions yet</p>
              <p className="text-sm text-gray-400">Start a practice session to track your progress</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => (
                <Card key={session.id} className="border-l-4" style={{ borderLeftColor: session.overallScore >= 70 ? '#10b981' : session.overallScore >= 50 ? '#f59e0b' : '#ef4444' }}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600">{formatDate(session.date)}</span>
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {session.mode === 'interview' ? 'Interview' : 'Public Speaking'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600">{formatDuration(session.duration)}</span>
                        </div>
                      </div>
                      <div className="text-center">
                        <div className={`text-4xl px-4 py-2 rounded-lg ${getScoreColor(session.overallScore)}`}>
                          {session.overallScore}
                        </div>
                        <Badge className="mt-2">{getScoreGrade(session.overallScore)}</Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-4 border-t">
                      {session.mode === 'interview' ? (
                        <>
                          <div className="flex items-center gap-2">
                            <Eye className="w-4 h-4 text-blue-600" />
                            <div className="text-sm">
                              <span className="text-gray-600">Eye Contact: </span>
                              <span>{session.metrics.eyeContact}%</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-purple-600" />
                            <div className="text-sm">
                              <span className="text-gray-600">Expression: </span>
                              <span>{session.metrics.facialExpressiveness || 0}%</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-green-600" />
                            <div className="text-sm">
                              <span className="text-gray-600">Confidence: </span>
                              <span>{session.metrics.confidence}%</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                            <div className="text-sm">
                              <span className="text-gray-600">Composure: </span>
                              <span>{100 - (session.metrics.nervousness || 0)}%</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-2">
                            <Hand className="w-4 h-4 text-blue-600" />
                            <div className="text-sm">
                              <span className="text-gray-600">Gestures: </span>
                              <span>{session.metrics.gestureUse || 0}%</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-purple-600" />
                            <div className="text-sm">
                              <span className="text-gray-600">Expressiveness: </span>
                              <span>{session.metrics.facialExpressiveness || 0}%</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-green-600" />
                            <div className="text-sm">
                              <span className="text-gray-600">Confidence: </span>
                              <span>{session.metrics.confidence}%</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Smile className="w-4 h-4 text-yellow-600" />
                            <div className="text-sm">
                              <span className="text-gray-600">Energy: </span>
                              <span>{session.metrics.smilingFrequency}%</span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}