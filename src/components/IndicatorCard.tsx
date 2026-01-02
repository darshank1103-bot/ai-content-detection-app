import { cn } from '@/lib/utils';
import { Check, AlertTriangle } from 'lucide-react';

interface Indicator {
  name: string;
  value: number;
  description: string;
  isAiIndicator: boolean;
}

interface IndicatorCardProps {
  indicator: Indicator;
  index: number;
}

export function IndicatorCard({ indicator, index }: IndicatorCardProps) {
  const percentage = Math.round(indicator.value * 100);
  
  return (
    <div 
      className="detection-card p-4 animate-fade-up"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center',
            indicator.isAiIndicator 
              ? 'bg-destructive/10 text-destructive' 
              : 'bg-success/10 text-success'
          )}>
            {indicator.isAiIndicator ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <Check className="w-4 h-4" />
            )}
          </div>
          <h4 className="font-semibold text-foreground">{indicator.name}</h4>
        </div>
        <span className={cn(
          'text-lg font-bold',
          indicator.isAiIndicator ? 'text-destructive' : 'text-success'
        )}>
          {percentage}%
        </span>
      </div>
      
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-3">
        <div 
          className={cn(
            'h-full rounded-full transition-all duration-700 ease-out',
            indicator.isAiIndicator ? 'bg-destructive' : 'bg-success'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      <p className="text-sm text-muted-foreground leading-relaxed">
        {indicator.description}
      </p>
    </div>
  );
}
