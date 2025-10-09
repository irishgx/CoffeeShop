import { forwardRef } from 'react';
import type { FieldError } from 'react-hook-form';

type CheckboxInputProps = {
  label: string;
  name: string;
  error?: FieldError;
  className?: string;
  labelClassName?: string;
};

export const CheckboxInput = forwardRef<HTMLInputElement, CheckboxInputProps>(
  ({ label, name, error, className = '', labelClassName = '', ...props }, ref) => {
    return (
      <div className={`flex items-start ${className}`}>
        <div className="flex items-center h-5">
          <input
            id={name}
            name={name}
            type="checkbox"
            ref={ref}
            className={`h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 ${
              error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } dark:bg-gray-700 dark:checked:bg-primary-600`}
            {...props}
          />
        </div>
        <div className="ml-3">
          <label
            htmlFor={name}
            className={`text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap ${labelClassName} ${
              error ? 'text-red-600 dark:text-red-400' : ''
            }`}
          >
            {label}
          </label>
          {error && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {error.message}
            </p>
          )}
        </div>
      </div>
    );
  }
);

CheckboxInput.displayName = 'CheckboxInput';
