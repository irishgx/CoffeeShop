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
    const [hasValue, setHasValue] = React.useState(false);

    // Only use JavaScript control for password fields
    const useJsControl = type === 'password';

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (useJsControl) {
        setHasValue(e.target.value.length > 0);
      }
      if (props.onChange) {
        props.onChange(e);
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      if (useJsControl) {
        setHasValue(e.target.value.length > 0);
      }
      if (props.onBlur) {
        props.onBlur(e);
      }
    };

    return (
      <div className="relative" style={{ '--input-bg': 'hsl(220 25% 18%)' } as React.CSSProperties}>
        <input
          id={inputId}
          ref={ref}
          type={type}
          placeholder=" "
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`peer w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring transition-colors
            ${error ? 'border-red-500' : 'border-muted-foreground/50'}`}
          style={{ 
            backgroundColor: 'hsl(220 25% 18%)', 
            color: 'hsl(210 40% 98%)',
            borderColor: 'hsl(220 25% 20%)',
            WebkitTextFillColor: 'hsl(210 40% 98%)'
          }}
          onChange={handleInputChange}
          onBlur={handleBlur}
          {...props}
        />
        <label
          htmlFor={inputId}
          className={`absolute left-4 z-10 origin-[0] scale-100 transform px-1 text-sm 
            ${error ? 'text-red-600 dark:text-red-500' : 'text-muted-foreground'} 
            duration-300 transition-all pointer-events-none
            ${useJsControl && hasValue 
              ? 'top-0 -translate-y-1/2 scale-75 bg-[var(--input-bg)] rounded-md' 
              : useJsControl 
                ? 'top-1/2 -translate-y-1/2 scale-100 bg-transparent peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:scale-75 peer-focus:px-1 peer-focus:text-ring peer-focus:bg-[var(--input-bg)] peer-focus:rounded-md'
                : 'peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:scale-75 peer-focus:px-1 peer-focus:text-ring peer-placeholder-shown:bg-transparent peer-focus:bg-[var(--input-bg)] peer-focus:rounded-md'
            }`}
        >
          {label}
        </label>
        {error && (
          <p id={errorId} className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error.message}
          </p>
        )}
      </div>
    );
  }
);

FloatingInput.displayName = 'FloatingInput';