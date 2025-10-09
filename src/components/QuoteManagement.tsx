import React, { useState, useEffect, useMemo } from 'react';
import { 
  Mail, 
  Phone, 
  Calendar, 
  Users, 
  MapPin, 
  MessageSquare, 
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Upload,
  Trash2,
  Eye,
  Search,
  Briefcase,
  Gift
} from 'lucide-react';
import { quoteStorage, exportQuotesData, importQuotesData, type QuoteRequest } from '../utils/quoteStorage';

interface QuoteManagementProps {
  className?: string;
}

const QuoteManagement: React.FC<QuoteManagementProps> = ({ className = '' }) => {
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<QuoteRequest | null>(null);
  const [filter, setFilter] = useState<'all' | QuoteRequest['status']>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Load quotes on component mount
  useEffect(() => {
    const loadQuotes = () => {
      try {
        const allQuotes = quoteStorage.load();
        setQuotes(allQuotes);
      } catch (error) {
        console.error('Failed to load quotes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadQuotes();
  }, []);

  // Filter and search quotes
  const filteredQuotes = useMemo(() => {
    let filtered = quotes;

    // Filter by status
    if (filter !== 'all') {
      filtered = filtered.filter(quote => quote.status === filter);
    }

    // Search by name, email, or event type
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(quote => 
        quote.name.toLowerCase().includes(term) ||
        quote.email.toLowerCase().includes(term) ||
        quote.eventType.toLowerCase().includes(term) ||
        quote.location.toLowerCase().includes(term)
      );
    }

    // Sort by creation date (newest first)
    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [quotes, filter, searchTerm]);

  // Update quote status
  const updateQuoteStatus = (id: string, status: QuoteRequest['status']) => {
    try {
      const updatedQuote = quoteStorage.update(id, { status });
      setQuotes(prev => prev.map(quote => quote.id === id ? updatedQuote : quote));
      if (selectedQuote?.id === id) {
        setSelectedQuote(updatedQuote);
      }
    } catch (error) {
      console.error('Failed to update quote status:', error);
    }
  };

  // Delete quote
  const deleteQuote = (id: string) => {
    if (window.confirm('Are you sure you want to delete this quote request?')) {
      try {
        quoteStorage.delete(id);
        setQuotes(prev => prev.filter(quote => quote.id !== id));
        if (selectedQuote?.id === id) {
          setSelectedQuote(null);
        }
      } catch (error) {
        console.error('Failed to delete quote:', error);
      }
    }
  };

  // Export quotes
  const handleExport = () => {
    exportQuotesData();
  };

  // Import quotes
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importQuotesData(file)
        .then(() => {
          const updatedQuotes = quoteStorage.load();
          setQuotes(updatedQuotes);
        })
        .catch(error => {
          console.error('Failed to import quotes:', error);
        });
    }
  };

  // Get status color and icon
  const getStatusInfo = (status: QuoteRequest['status']) => {
    switch (status) {
      case 'new':
        return { color: 'text-blue-600 bg-blue-100', icon: AlertCircle, label: 'New' };
      case 'contacted':
        return { color: 'text-yellow-600 bg-yellow-100', icon: Clock, label: 'Contacted' };
      case 'quoted':
        return { color: 'text-purple-600 bg-purple-100', icon: MessageSquare, label: 'Quoted' };
      case 'booked':
        return { color: 'text-green-600 bg-green-100', icon: CheckCircle, label: 'Booked' };
      case 'cancelled':
        return { color: 'text-red-600 bg-red-100', icon: XCircle, label: 'Cancelled' };
      default:
        return { color: 'text-muted-foreground bg-muted', icon: AlertCircle, label: 'Unknown' };
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Quote Requests</h2>
          <p className="text-muted-foreground">Manage customer quote requests and inquiries</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="group inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-md"
          >
            <Download className="h-4 w-4 mr-2 text-white transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-blue-100" />
            <span>Export</span>
          </button>
          
          <label className="group inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 active:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 shadow-md cursor-pointer">
            <Upload className="h-4 w-4 mr-2 text-white transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-green-100" />
            <span>Import</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {['new', 'contacted', 'quoted', 'booked', 'cancelled'].map((status) => {
          const count = quotes.filter(q => q.status === status).length;
          const statusInfo = getStatusInfo(status as QuoteRequest['status']);
          const Icon = statusInfo.icon;
          
          return (
            <div key={status} className="bg-card p-4 rounded-lg shadow-md">
              <div className="flex items-center gap-2">
                <Icon className={`h-5 w-5 ${statusInfo.color}`} />
                <div>
                  <p className="text-2xl font-bold text-foreground">{count}</p>
                  <p className="text-sm text-muted-foreground capitalize">{statusInfo.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search quotes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
            />
          </div>
        </div>
        
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="px-4 py-2 rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="quoted">Quoted</option>
          <option value="booked">Booked</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quote List */}
        <div className="lg:col-span-2 space-y-4">
          {filteredQuotes.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No quotes found</h3>
              <p className="text-muted-foreground">
                {searchTerm || filter !== 'all' 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'No quote requests have been submitted yet.'
                }
              </p>
            </div>
          ) : (
            filteredQuotes.map((quote) => {
              const statusInfo = getStatusInfo(quote.status);
              const Icon = statusInfo.icon;
              
              return (
                <div
                  key={quote.id}
                  className={`bg-card p-4 rounded-lg shadow-md cursor-pointer transition-all duration-200 hover:shadow-lg ${
                    selectedQuote?.id === quote.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedQuote(quote)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-foreground">{quote.name}</h3>
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                          <Icon className="h-3 w-3" />
                          {statusInfo.label}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                        <div className="flex items-center gap-1">
                          <Mail className="h-4 w-4" />
                          {quote.email}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(quote.eventDate).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {quote.guestCount} guests
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {quote.location}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-1 ml-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedQuote(quote);
                        }}
                        className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteQuote(quote.id);
                        }}
                        className="p-1 text-muted-foreground hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Quote Details */}
        <div className="lg:col-span-1">
          {selectedQuote ? (
            <div className="bg-card p-6 rounded-lg shadow-md sticky top-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Quote Details</h3>
                <button
                  onClick={() => setSelectedQuote(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Contact Info */}
                <div>
                  <h4 className="font-medium text-foreground mb-2">Contact Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{selectedQuote.email}</span>
                    </div>
                    {selectedQuote.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{selectedQuote.phone}</span>
                      </div>
                    )}
                    {selectedQuote.company && (
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{selectedQuote.company}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Event Details */}
                <div>
                  <h4 className="font-medium text-foreground mb-2">Event Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{new Date(selectedQuote.eventDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{selectedQuote.guestCount} guests</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{selectedQuote.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Gift className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{selectedQuote.eventType}</span>
                    </div>
                    {selectedQuote.budget && (
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{selectedQuote.budget}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Message */}
                {selectedQuote.message && (
                  <div>
                    <h4 className="font-medium text-foreground mb-2">Message</h4>
                    <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                      {selectedQuote.message}
                    </p>
                  </div>
                )}

                {/* Status Update */}
                <div>
                  <h4 className="font-medium text-foreground mb-2">Update Status</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {['new', 'contacted', 'quoted', 'booked', 'cancelled'].map((status) => {
                      const statusInfo = getStatusInfo(status as QuoteRequest['status']);
                      const isActive = selectedQuote.status === status;
                      
                      return (
                        <button
                          key={status}
                          onClick={() => updateQuoteStatus(selectedQuote.id, status as QuoteRequest['status'])}
                          className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                            isActive
                              ? statusInfo.color
                              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                          }`}
                        >
                          {statusInfo.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Timestamps */}
                <div className="pt-4 border-t border-border">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div>Created: {formatDate(selectedQuote.createdAt)}</div>
                    <div>Updated: {formatDate(selectedQuote.updatedAt)}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card p-6 rounded-lg shadow-md text-center">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Select a Quote</h3>
              <p className="text-muted-foreground">Choose a quote request to view details and manage status.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuoteManagement;
