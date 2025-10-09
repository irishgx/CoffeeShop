import React, { useId } from 'react';
import type { FieldError } from 'react-hook-form';

interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: FieldError;
}

export const FloatingInput = React.forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ label, id, error, type = 'text', ...props }, ref) => {
    const reactId = useId();
    const inputId = id || `fi-${reactId}`;
    const errorId = `${inputId}-error`;

    return (
      <div className="relative">
        <input
          id={inputId}
          ref={ref}
          type={type}
          placeholder=" " // Required for the peer-placeholder-shown to work
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`peer block w-full appearance-none rounded-lg border-2 
            ${error ? 'border-red-500' : 'border-muted-foreground/50'} 
            bg-transparent px-2.5 pb-2.5 pt-4 text-sm text-foreground 
            focus:border-ring focus:outline-none focus:ring-0`}
          {...props}
        />
        <label
          htmlFor={inputId}
          className={`absolute top-2 left-1 z-10 origin-[0] -translate-y-4 scale-75 transform px-2 text-sm 
            ${error ? 'text-red-600 dark:text-red-500' : 'text-muted-foreground'} 
            duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 
            peer-focus:top-2 peer-focus:-translate-y-4 peer-focus:scale-75 peer-focus:px-2 
            peer-focus:text-ring
            bg-card`}
        >
          {label}
        </label>
        {error && (
          <p id={errorId} className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
            {error.message}
          </p>
        )}
      </div>
    );
  }
);

FloatingInput.displayName = 'FloatingInput';