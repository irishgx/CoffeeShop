import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
}

export const Card: React.FC<CardProps> = ({ className, children, ...props }) => {
  return (
    <div
      className={cn('bg-card p-6 rounded-lg shadow-md', className)}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;


