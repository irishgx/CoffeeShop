import * as React from 'react';
import { cn } from '../../../lib/utils';

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: 'default' | 'search';
  icon?: React.ReactNode;
}

const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ className, variant = 'default', icon, ...props }, ref) => {
    const baseClasses = "w-full py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground border-input transition-colors";
    
    if (variant === 'search' && icon) {
      return (
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none flex items-center justify-center z-10">
            {icon}
          </div>
          <input
            className={cn(baseClasses, "pl-10 pr-3", className)}
            ref={ref}
            {...props}
          />
        </div>
      );
    }
    
    return (
      <input
        className={cn(baseClasses, "px-3", className)}
        ref={ref}
        {...props}
      />
    );
  }
);

TextInput.displayName = "TextInput";

export { TextInput };