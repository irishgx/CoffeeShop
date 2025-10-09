import React from 'react';
import { Link } from 'react-router-dom';

type PrimaryButtonProps = {
  children: React.ReactNode;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  to?: string;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  legacy?: boolean;
};

export default function PrimaryButton({
  children,
  icon,
  loading = false,
  disabled = false,
  to,
  type = 'button',
  className = '',
  legacy = false,
}: PrimaryButtonProps) {
  const modernClasses = `group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-200 no-underline hover:no-underline shadow-md`;
  const legacyClasses = `group inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300 ${className}`;
  const baseClasses = legacy ? `${legacyClasses} ${className}` : `${modernClasses} ${className}`;

  const iconClasses = 'h-5 w-5 mr-2 transition-transform duration-300 ease-in-out will-change-transform transition-colors group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300 text-primary-foreground';

  const renderContent = (
    <>
      {loading ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Signing in...
        </>
      ) : (
        <>
          {icon && <span className={iconClasses}>{icon}</span>}
          <span className="ml-1">{children}</span>
        </>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={baseClasses} aria-disabled={disabled || loading}>
        {renderContent}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled || loading} className={baseClasses}>
      {renderContent}
    </button>
  );
}
