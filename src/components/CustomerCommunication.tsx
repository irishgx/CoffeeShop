// src/components/CustomerCommunication.tsx
import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Send, 
  Users, 
  Target, 
  Calendar, 
  Gift, 
  Bell, 
  MessageSquare,
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { customerStorage } from '../utils/customerStorage';
import { userStorage } from '../utils/userStorage';
import type { Customer } from '../types/customer';

interface Campaign {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'push';
  subject: string;
  content: string;
  targetSegment: string;
  scheduledDate?: string;
  status: 'draft' | 'scheduled' | 'sent' | 'failed';
  recipients: number;
  sent: number;
  opened: number;
  clicked: number;
  createdAt: string;
}

interface Notification {
  id: string;
  type: 'promotion' | 'event' | 'reminder' | 'welcome';
  title: string;
  message: string;
  targetSegment: string;
  scheduledDate?: string;
  status: 'draft' | 'scheduled' | 'sent' | 'failed';
  createdAt: string;
}

const CustomerCommunication: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedTab, setSelectedTab] = useState<'campaigns' | 'notifications' | 'templates'>('campaigns');
  const [isCreating, setIsCreating] = useState(false);
  const [newCampaign, setNewCampaign] = useState<Partial<Campaign>>({});
  const [newNotification, setNewNotification] = useState<Partial<Notification>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const allCustomers = customerStorage.load();
      setCustomers(allCustomers);
      
      // Load sample campaigns and notifications
      setCampaigns([
        {
          id: '1',
          name: 'Welcome New Customers',
          type: 'email',
          subject: 'Welcome to Our Coffee Shop!',
          content: 'Thank you for joining us. Enjoy 10% off your first order!',
          targetSegment: 'new',
          status: 'sent',
          recipients: 25,
          sent: 25,
          opened: 20,
          clicked: 15,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          name: 'VIP Customer Appreciation',
          type: 'email',
          subject: 'Exclusive VIP Offer',
          content: 'As a valued VIP customer, enjoy 20% off your next order!',
          targetSegment: 'vip',
          status: 'scheduled',
          recipients: 12,
          sent: 0,
          opened: 0,
          clicked: 0,
          createdAt: new Date().toISOString()
        }
      ]);

      setNotifications([
        {
          id: '1',
          type: 'promotion',
          title: 'Flash Sale - 50% Off Pastries',
          message: 'Limited time offer! Get 50% off all pastries today only.',
          targetSegment: 'all',
          status: 'sent',
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          type: 'event',
          title: 'Live Music Night',
          message: 'Join us this Friday for live music and special drinks!',
          targetSegment: 'regular',
          status: 'scheduled',
          createdAt: new Date().toISOString()
        }
      ]);
    } catch (error) {
      console.error('Failed to load communication data:', error);
    }
  };

  const getSegmentStats = (segment: string) => {
    switch (segment) {
      case 'all':
        return customers.length;
      case 'new':
        return customers.filter(c => {
          const regDate = new Date(c.registrationDate);
          return regDate >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        }).length;
      case 'vip':
        return customers.filter(c => c.totalSpent > 500).length;
      case 'regular':
        return customers.filter(c => c.totalOrders > 10).length;
      case 'at-risk':
        return customers.filter(c => {
          const lastLogin = c.lastLoginDate ? new Date(c.lastLoginDate) : new Date(c.registrationDate);
          return lastLogin < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        }).length;
      default:
        return 0;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'scheduled':
        return <Clock className="h-4 w-4 text-blue-600" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-green-100 text-green-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const handleCreateCampaign = () => {
    if (newCampaign.name && newCampaign.subject && newCampaign.content) {
      const campaign: Campaign = {
        id: Date.now().toString(),
        name: newCampaign.name,
        type: newCampaign.type || 'email',
        subject: newCampaign.subject,
        content: newCampaign.content,
        targetSegment: newCampaign.targetSegment || 'all',
        status: 'draft',
        recipients: getSegmentStats(newCampaign.targetSegment || 'all'),
        sent: 0,
        opened: 0,
        clicked: 0,
        createdAt: new Date().toISOString()
      };
      
      setCampaigns([...campaigns, campaign]);
      setNewCampaign({});
      setIsCreating(false);
    }
  };

  const handleCreateNotification = () => {
    if (newNotification.title && newNotification.message) {
      const notification: Notification = {
        id: Date.now().toString(),
        type: newNotification.type || 'promotion',
        title: newNotification.title,
        message: newNotification.message,
        targetSegment: newNotification.targetSegment || 'all',
        status: 'draft',
        createdAt: new Date().toISOString()
      };
      
      setNotifications([...notifications, notification]);
      setNewNotification({});
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-card-foreground flex items-center gap-2">
              <MessageSquare className="h-6 w-6" />
              Customer Communication
            </h2>
            <p className="text-muted-foreground mt-1">
              Manage email campaigns, notifications, and customer outreach
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {[
            { key: 'campaigns', label: 'Email Campaigns', icon: Mail },
            { key: 'notifications', label: 'Notifications', icon: Bell },
            { key: 'templates', label: 'Templates', icon: Gift }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSelectedTab(key as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                selectedTab === key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Email Campaigns Tab */}
      {selectedTab === 'campaigns' && (
        <div className="space-y-6">
          {/* Campaign Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-card p-4 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Campaigns</p>
                  <p className="text-2xl font-bold">{campaigns.length}</p>
                </div>
                <Mail className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <div className="bg-card p-4 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Sent</p>
                  <p className="text-2xl font-bold text-green-600">
                    {campaigns.filter(c => c.status === 'sent').length}
                  </p>
                </div>
                <Send className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <div className="bg-card p-4 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Scheduled</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {campaigns.filter(c => c.status === 'scheduled').length}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <div className="bg-card p-4 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Open Rate</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {campaigns.length > 0 
                      ? Math.round(campaigns.reduce((sum, c) => sum + (c.opened / c.sent), 0) / campaigns.length * 100)
                      : 0}%
                  </p>
                </div>
                <Target className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
          </div>

          {/* Create Campaign Button */}
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-card-foreground">Campaigns</h3>
            <button
              onClick={() => setIsCreating(true)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              <Mail className="h-4 w-4" />
              Create Campaign
            </button>
          </div>

          {/* Campaigns List */}
          <div className="bg-card rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Campaign</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Target</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Recipients</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Performance</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => (
                  <tr key={campaign.id} className="border-b border-muted-foreground/10 hover:bg-muted/50">
                    <td className="py-3 px-4">
                      <div>
                        <div className="font-medium">{campaign.name}</div>
                        <div className="text-sm text-muted-foreground">{campaign.subject}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {campaign.targetSegment}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm">
                        <div>{campaign.recipients} total</div>
                        <div className="text-muted-foreground">{campaign.sent} sent</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(campaign.status)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                          {campaign.status}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm">
                        <div>Opened: {campaign.opened} ({campaign.sent > 0 ? Math.round(campaign.opened / campaign.sent * 100) : 0}%)</div>
                        <div>Clicked: {campaign.clicked} ({campaign.sent > 0 ? Math.round(campaign.clicked / campaign.sent * 100) : 0}%)</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button className="p-1 text-blue-600 hover:text-blue-700" title="Edit">
                          <MessageSquare className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-green-600 hover:text-green-700" title="Send">
                          <Send className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-purple-600 hover:text-purple-700" title="Analytics">
                          <Target className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {selectedTab === 'notifications' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-card-foreground">Push Notifications</h3>
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Create Notification
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notifications.map((notification) => (
              <div key={notification.id} className="bg-card p-4 rounded-lg shadow-md">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium">{notification.title}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(notification.status)}`}>
                    {notification.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{notification.message}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Target: {notification.targetSegment}</span>
                  <span>{new Date(notification.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {selectedTab === 'templates' && (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-card-foreground">Email Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Welcome Email', type: 'welcome', description: 'For new customers' },
              { name: 'Promotion Email', type: 'promotion', description: 'For sales and offers' },
              { name: 'Event Invitation', type: 'event', description: 'For special events' },
              { name: 'Birthday Email', type: 'birthday', description: 'For customer birthdays' },
              { name: 'Re-engagement', type: 'reengagement', description: 'For inactive customers' },
              { name: 'VIP Exclusive', type: 'vip', description: 'For VIP customers' }
            ].map((template) => (
              <div key={template.type} className="bg-card p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer">
                <div className="flex items-center gap-3 mb-2">
                  <Gift className="h-5 w-5 text-primary" />
                  <h4 className="font-medium">{template.name}</h4>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
                <button className="text-sm text-primary hover:text-primary/80">Use Template</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Campaign Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg shadow-lg w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-card-foreground mb-4">Create New Campaign</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Campaign Name</label>
                <input
                  type="text"
                  value={newCampaign.name || ''}
                  onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                  className="w-full px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground"
                  placeholder="Enter campaign name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Subject Line</label>
                <input
                  type="text"
                  value={newCampaign.subject || ''}
                  onChange={(e) => setNewCampaign({ ...newCampaign, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground"
                  placeholder="Enter subject line"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Target Segment</label>
                <select
                  value={newCampaign.targetSegment || 'all'}
                  onChange={(e) => setNewCampaign({ ...newCampaign, targetSegment: e.target.value })}
                  className="w-full px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground"
                >
                  <option value="all">All Customers ({getSegmentStats('all')})</option>
                  <option value="new">New Customers ({getSegmentStats('new')})</option>
                  <option value="vip">VIP Customers ({getSegmentStats('vip')})</option>
                  <option value="regular">Regular Customers ({getSegmentStats('regular')})</option>
                  <option value="at-risk">At-Risk Customers ({getSegmentStats('at-risk')})</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Email Content</label>
                <textarea
                  value={newCampaign.content || ''}
                  onChange={(e) => setNewCampaign({ ...newCampaign, content: e.target.value })}
                  className="w-full px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground h-24"
                  placeholder="Enter email content"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={handleCreateCampaign}
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Create Campaign
              </button>
              <button
                onClick={() => {
                  setIsCreating(false);
                  setNewCampaign({});
                }}
                className="flex-1 px-4 py-2 border border-muted-foreground/50 rounded-lg hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerCommunication;
