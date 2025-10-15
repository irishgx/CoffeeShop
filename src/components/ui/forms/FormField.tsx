import * as React from 'react';
import { cn } from '../../../lib/utils';

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  error?: string;
  required?: boolean;
  children: React.ReactElement;
}

const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  ({ className, label, error, required, children, ...props }, ref) => {
    const childId = children.props.id || `field-${Math.random().toString(36).substr(2, 9)}`;
    
    return (
      <div ref={ref} className={cn("space-y-2", className)} {...props}>
        {label && (
          <label 
            htmlFor={childId}
            className="block text-sm font-medium text-foreground"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        
        {React.cloneElement(children, {
          id: childId,
          'aria-invalid': error ? 'true' : 'false',
          'aria-describedby': error ? `${childId}-error` : undefined,
        })}
        
        {error && (
          <p 
            id={`${childId}-error`}
            className="text-sm text-red-600 dark:text-red-400"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

FormField.displayName = "FormField";

export { FormField };
