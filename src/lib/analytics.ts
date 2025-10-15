// Analytics wrapper with proper typing and error handling
interface AnalyticsEvent {
  event: string;
  properties?: Record<string, any>;
}

interface AnalyticsInstance {
  track: (event: string, properties?: Record<string, any>) => void;
  identify?: (userId: string, traits?: Record<string, any>) => void;
  page?: (name?: string, properties?: Record<string, any>) => void;
}

declare global {
  interface Window {
    analytics?: AnalyticsInstance;
  }
}

class AnalyticsWrapper {
  private isEnabled: boolean;
  private debugMode: boolean;

  constructor() {
    this.isEnabled = typeof window !== 'undefined' && !!window.analytics;
    this.debugMode = import.meta.env.DEV;
  }

  private log(message: string, data?: any) {
    if (this.debugMode) {
      console.log(`[Analytics] ${message}`, data);
    }
  }

  track(event: string, properties?: Record<string, any>): void {
    if (!this.isEnabled) {
      this.log('Analytics not available, event not tracked', { event, properties });
      return;
    }

    try {
      this.log('Tracking event', { event, properties });
      window.analytics!.track(event, properties);
    } catch (error) {
      console.error('[Analytics] Failed to track event:', error);
    }
  }

  identify(userId: string, traits?: Record<string, any>): void {
    if (!this.isEnabled) {
      this.log('Analytics not available, identify not called', { userId, traits });
      return;
    }

    if (window.analytics!.identify) {
      try {
        this.log('Identifying user', { userId, traits });
        window.analytics!.identify(userId, traits);
      } catch (error) {
        console.error('[Analytics] Failed to identify user:', error);
      }
    }
  }

  page(name?: string, properties?: Record<string, any>): void {
    if (!this.isEnabled) {
      this.log('Analytics not available, page not tracked', { name, properties });
      return;
    }

    if (window.analytics!.page) {
      try {
        this.log('Tracking page view', { name, properties });
        window.analytics!.page(name, properties);
      } catch (error) {
        console.error('[Analytics] Failed to track page view:', error);
      }
    }
  }

  // Convenience methods for common events
  trackPageView(pageName: string, properties?: Record<string, any>): void {
    this.page(pageName, properties);
  }

  trackUserAction(action: string, properties?: Record<string, any>): void {
    this.track(`user_${action}`, properties);
  }

  trackOrderEvent(event: string, orderData?: Record<string, any>): void {
    this.track(`order_${event}`, orderData);
  }

  trackError(error: string, context?: Record<string, any>): void {
    this.track('error_occurred', { error, ...context });
  }
}

// Export singleton instance
export const analytics = new AnalyticsWrapper();

// Export types for use in components
export type { AnalyticsEvent, AnalyticsInstance };
