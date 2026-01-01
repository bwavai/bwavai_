import { forwardRef } from 'react';

interface WaveformAnimationProps {
  className?: string;
  barCount?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const WaveformAnimation = forwardRef<HTMLDivElement, WaveformAnimationProps>(
  ({ className = '', barCount = 8, size = 'md' }, ref) => {
    const sizeClasses = {
      sm: 'h-4 gap-0.5',
      md: 'h-8 gap-1',
      lg: 'h-12 gap-1.5',
    };

    const barWidths = {
      sm: 'w-0.5',
      md: 'w-1',
      lg: 'w-1.5',
    };

    return (
      <div ref={ref} className={`flex items-center justify-center ${sizeClasses[size]} ${className}`}>
        {Array.from({ length: barCount }).map((_, i) => (
          <div
            key={i}
            className={`waveform-line ${barWidths[size]}`}
            style={{
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>
    );
  }
);

WaveformAnimation.displayName = 'WaveformAnimation';
