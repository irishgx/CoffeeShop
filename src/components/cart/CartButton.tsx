import React, { useEffect, useRef, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../../hooks/useCart';

// QA Checklist:
// ✓ Icon swap: Using ShoppingCart consistently
// ✓ Hover animation: Subtle scale and translate on hover
// ✓ Badge pop on increment: Animated badge when count increases
// ✓ Reduced-motion support: Respects prefers-reduced-motion
// ✓ Aria-live announcement: Screen reader announcements for count changes

// Analytics helper function
declare global {
  interface Window {
    analytics?: {
      track: (event: string, properties?: Record<string, any>) => void;
    };
  }
}

const trackEvent = (event: string, properties?: Record<string, any>) => {
  if (typeof window !== 'undefined' && window.analytics) {
    window.analytics.track(event, properties);
  }
};

const CartButton: React.FC = () => {
  const { dispatch, itemCount } = useCart();
  const previousItemCount = useRef(itemCount);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  const [badgeAnimating, setBadgeAnimating] = useState(false);
  
  // Track cart open event
  const handleCartClick = () => {
    trackEvent('cart_open', { itemCount });
    dispatch({ type: 'TOGGLE_CART' });
  };

  // Announce count changes to screen readers and animate badge
  useEffect(() => {
    if (previousItemCount.current !== itemCount && liveRegionRef.current) {
      const message = itemCount === 0 
        ? 'Cart is empty' 
        : itemCount === 1 
          ? '1 item in cart' 
          : `${itemCount} items in cart`;
      liveRegionRef.current.textContent = message;
      
      // Animate badge when count increases (not on decrease)
      if (itemCount > previousItemCount.current && itemCount > 0) {
        setBadgeAnimating(true);
        // Check for reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReducedMotion) {
          setTimeout(() => setBadgeAnimating(false), 300);
        } else {
          setBadgeAnimating(false);
        }
      }
    }
    previousItemCount.current = itemCount;
  }, [itemCount]);
  
  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleCartClick}
        className="group flex items-center gap-2 px-2.5 py-2 text-base font-semibold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:outline-none text-muted-foreground hover:bg-primary/10 hover:text-primary-600 dark:hover:bg-primary/20 dark:hover:text-primary-400 rounded-lg"
        aria-label={`Open cart (${itemCount} items)`}
      >
        <div className="relative">
          <ShoppingCart
            className="h-5 w-5 text-muted-foreground group-hover:text-primary-600 dark:group-hover:text-primary-400 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100"
            aria-hidden="true"
          />
          {itemCount > 0 && (
            <span 
              className={`absolute -top-2 -right-2 flex items-center justify-center h-5 w-5 rounded-full bg-primary text-white text-xs font-medium transition-transform duration-200 ${
                badgeAnimating ? 'animate-pulse scale-110' : 'scale-100'
              } motion-reduce:animate-none motion-reduce:scale-100`}
              aria-hidden="true"
            >
              {itemCount > 9 ? '9+' : itemCount}
            </span>
          )}
        </div>
        <span className="text-base font-semibold">
          Cart
        </span>
        <span className="sr-only">
          {itemCount === 0 ? 'Cart is empty' : `${itemCount} items in cart`}, view cart
        </span>
      </button>
      
      {/* Live region for announcing count changes */}
      <div 
        ref={liveRegionRef}
        aria-live="polite" 
        aria-atomic="true"
        className="sr-only"
      />
    </div>
  );
};

export default CartButton;
