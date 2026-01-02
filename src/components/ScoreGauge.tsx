import { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface ScoreGaugeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ScoreGauge({ score, size = 'md', className }: ScoreGaugeProps) {
  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-36 h-36',
    lg: 'w-48 h-48',
  };

  const strokeWidth = size === 'sm' ? 6 : size === 'md' ? 8 : 10;
  const radius = size === 'sm' ? 40 : size === 'md' ? 60 : 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const scoreColor = useMemo(() => {
    if (score < 30) return 'text-success stroke-success';
    if (score < 60) return 'text-warning stroke-warning';
    return 'text-destructive stroke-destructive';
  }, [score]);

  const label = useMemo(() => {
    if (score < 30) return 'Likely Human';
    if (score < 60) return 'Uncertain';
    return 'Likely AI';
  }, [score]);

  return (
    <div className={cn('relative flex items-center justify-center', sizeClasses[size], className)}>
      <svg className="w-full h-full transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="50%"
          cy="50%"
          r={radius}
          className="stroke-muted"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx="50%"
          cy="50%"
          r={radius}
          className={cn('transition-all duration-1000 ease-out', scoreColor)}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            filter: 'drop-shadow(0 0 6px currentColor)',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('font-bold', scoreColor, {
          'text-2xl': size === 'sm',
          'text-4xl': size === 'md',
          'text-5xl': size === 'lg',
        })}>
          {Math.round(score)}%
        </span>
        <span className={cn('text-muted-foreground font-medium', {
          'text-xs': size === 'sm',
          'text-sm': size === 'md',
          'text-base': size === 'lg',
        })}>
          {label}
        </span>
      </div>
    </div>
  );
}
