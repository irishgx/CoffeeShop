import { cn } from '@/lib/utils';

type LoadingSpinnerProps = {
  fullScreen?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
};

export function LoadingSpinner({ 
  fullScreen = false, 
  className = '',
  size = 'md' 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  const spinner = (
    <div className={cn("animate-spin rounded-full border-2 border-current border-t-transparent", 
      sizeClasses[size], 
      className
    )}>
      <span className="sr-only">Loading...</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}
