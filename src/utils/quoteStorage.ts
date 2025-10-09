// Quote Request Storage Utility for persistent quote request data storage
export interface QuoteRequest {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  eventType: string;
  eventDate: string;
  guestCount: string;
  location: string;
  budget?: string;
  message: string;
  status: 'new' | 'contacted' | 'quoted' | 'booked' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'coffee_shop_quotes';

// Helper function to safely parse JSON
const safeJsonParse = <T>(jsonString: string, fallback: T): T => {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.warn('Failed to parse JSON, using fallback:', error);
    return fallback;
  }
};

// Helper function to safely stringify JSON
const safeJsonStringify = (data: any): string => {
  try {
    return JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Failed to stringify data:', error);
    return '[]';
  }
};

// Quote storage functions
export const quoteStorage = {
  // Load quotes from localStorage
  load: (): QuoteRequest[] => {
    if (typeof window === 'undefined') return [];
    
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return safeJsonParse(stored, []);
    }
    
    return [];
  },

  // Save quotes to localStorage
  save: (quotes: QuoteRequest[]): void => {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(STORAGE_KEY, safeJsonStringify(quotes));
  },

  // Add a new quote request
  add: (quote: Omit<QuoteRequest, 'id' | 'createdAt' | 'updatedAt' | 'status'>): QuoteRequest => {
    const quotes = quoteStorage.load();
    const newQuote: QuoteRequest = {
      ...quote,
      id: `quote-${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    quotes.push(newQuote);
    quoteStorage.save(quotes);
    return newQuote;
  },

  // Update an existing quote
  update: (id: string, updates: Partial<QuoteRequest>): QuoteRequest => {
    const quotes = quoteStorage.load();
    const index = quotes.findIndex(quote => quote.id === id);
    if (index === -1) throw new Error('Quote not found');
    
    const updatedQuote = { 
      ...quotes[index], 
      ...updates,
      updatedAt: new Date().toISOString()
    };
    quotes[index] = updatedQuote;
    quoteStorage.save(quotes);
    return updatedQuote;
  },

  // Delete a quote
  delete: (id: string): void => {
    const quotes = quoteStorage.load();
    const filteredQuotes = quotes.filter(quote => quote.id !== id);
    quoteStorage.save(filteredQuotes);
  },

  // Find quote by ID
  findById: (id: string): QuoteRequest | undefined => {
    const quotes = quoteStorage.load();
    return quotes.find(quote => quote.id === id);
  },

  // Get quotes by status
  getByStatus: (status: QuoteRequest['status']): QuoteRequest[] => {
    const quotes = quoteStorage.load();
    return quotes.filter(quote => quote.status === status);
  },

  // Get recent quotes (last 30 days)
  getRecent: (): QuoteRequest[] => {
    const quotes = quoteStorage.load();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return quotes.filter(quote => 
      new Date(quote.createdAt) >= thirtyDaysAgo
    ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
};

// Export data for download (useful for backup)
export const exportQuotesData = () => {
  const quotes = quoteStorage.load();
  
  const data = {
    quotes,
    exportedAt: new Date().toISOString(),
    version: '1.0.0'
  };
  
  const blob = new Blob([safeJsonStringify(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `coffee-shop-quotes-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Import data from JSON file
export const importQuotesData = (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = safeJsonParse(e.target?.result as string, null) as any;
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid data format');
        }
        
        if (data.quotes && Array.isArray(data.quotes)) {
          quoteStorage.save(data.quotes);
        }
        
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};
