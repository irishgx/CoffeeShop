declare module '@stripe/react-stripe-js' {
  import * as React from 'react';
  import type { Stripe, StripeElements } from '@stripe/stripe-js';
  export const Elements: React.FC<{ stripe: Promise<Stripe | null> | Stripe | null; children?: React.ReactNode }>; 
  export const CardElement: React.FC<{ options?: Record<string, any> }>; 
  export function useStripe(): Stripe | null;
  export function useElements(): StripeElements | null;
}

declare module '@stripe/stripe-js' {
  export interface Stripe {}
  export interface StripeElements {
    getElement: (type: any) => any;
  }
  export function loadStripe(key: string): Promise<Stripe | null>;
}


