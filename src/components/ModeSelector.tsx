import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Briefcase, Mic2, Check } from 'lucide-react';
import { EvaluationMode } from '../App';

interface ModeSelectorProps {
  selectedMode: EvaluationMode;
  onModeChange: (mode: EvaluationMode) => void;
  disabled?: boolean;
}

export function ModeSelector({ selectedMode, onModeChange, disabled = false }: ModeSelectorProps) {
  const modes = [
    {
      id: 'interview' as EvaluationMode,
      title: 'Interview Mode',
      icon: Briefcase,
      description: 'Optimized for job interviews and professional conversations',
      focus: [
        'Eye Contact (40%)',
        'Facial Expression (30%)',
        'Confidence (20%)',
        'Composure (10%)',
      ],
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
    },
    {
      id: 'public-speaking' as EvaluationMode,
      title: 'Public Speaking & MC',
      icon: Mic2,
      description: 'Designed for presentations, hosting, and public speaking',
      focus: [
        'Gesture Use (35%)',
        'Facial Expressiveness (25%)',
        'Confidence (25%)',
        'Positive Energy (15%)',
      ],
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Evaluation Mode</CardTitle>
        <CardDescription>
          Choose the mode that best fits your practice session
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modes.map((mode) => {
            const Icon = mode.icon;
            const isSelected = selectedMode === mode.id;
            
            return (
              <button
                key={mode.id}
                onClick={() => !disabled && onModeChange(mode.id)}
                disabled={disabled}
                className={`
                  relative text-left p-4 rounded-lg border-2 transition-all
                  ${isSelected 
                    ? `${mode.borderColor} ${mode.bgColor} shadow-md` 
                    : 'border-gray-200 bg-white hover:border-gray-300'
                  }
                  ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-sm'}
                `}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3">
                    <div className={`w-6 h-6 rounded-full bg-gradient-to-r ${mode.color} flex items-center justify-center`}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                )}
                
                <div className="flex items-start gap-3 mb-3">
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${mode.color}`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-1">{mode.title}</h3>
                    <p className="text-sm text-gray-600">{mode.description}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">Focus Areas</Badge>
                  </div>
                  <ul className="space-y-1">
                    {mode.focus.map((item, index) => (
                      <li key={index} className="text-xs text-gray-600 flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </button>
            );
          })}
        </div>

        {disabled && (
          <p className="text-sm text-amber-600 mt-3 text-center">
            Stop the current session to change evaluation mode
          </p>
        )}
      </CardContent>
    </Card>
  );
}
