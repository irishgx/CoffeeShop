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
  XCircle,
  Bold,
  Italic,
  Underline,
  Link,
  Image,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  Type,
  Palette,
  Eye,
  Save,
  Copy,
  Trash2,
  Plus,
  Minus,
  Settings,
  BarChart3,
  Code,
  Zap,
  Star,
  Heart,
  Coffee,
  DollarSign,
  Percent,
  Clock3,
  MapPin as Location,
  Phone as PhoneIcon,
  Mail as MailIcon,
  User,
  Calendar as CalendarIcon,
  Gift as GiftIcon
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
  htmlContent?: string;
  template?: string;
  targetSegment: string;
  scheduledDate?: string;
  status: 'draft' | 'scheduled' | 'sent' | 'failed';
  recipients: number;
  sent: number;
  opened: number;
  clicked: number;
  createdAt: string;
  personalization?: PersonalizationSettings;
  design?: DesignSettings;
}

interface PersonalizationSettings {
  useFirstName: boolean;
  useLastName: boolean;
  useTotalSpent: boolean;
  useTotalOrders: boolean;
  useLastOrderDate: boolean;
  useFavoriteItems: boolean;
  customFields: { key: string; value: string }[];
}

interface DesignSettings {
  backgroundColor: string;
  textColor: string;
  primaryColor: string;
  fontFamily: string;
  fontSize: number;
  layout: 'single' | 'two-column' | 'three-column';
  headerImage?: string;
  footerText?: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  category: 'welcome' | 'promotion' | 'event' | 'birthday' | 'reengagement' | 'vip' | 'newsletter';
  subject: string;
  htmlContent: string;
  preview: string;
  variables: string[];
  isCustom: boolean;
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
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTab, setSelectedTab] = useState<'campaigns' | 'notifications' | 'templates'>('campaigns');
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [newCampaign, setNewCampaign] = useState<Partial<Campaign>>({});
  const [newNotification, setNewNotification] = useState<Partial<Notification>>({});
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [editorMode, setEditorMode] = useState<'visual' | 'html' | 'preview'>('visual');
  const [personalization, setPersonalization] = useState<PersonalizationSettings>({
    useFirstName: true,
    useLastName: false,
    useTotalSpent: false,
    useTotalOrders: false,
    useLastOrderDate: false,
    useFavoriteItems: false,
    customFields: []
  });
  const [design, setDesign] = useState<DesignSettings>({
    backgroundColor: '#ffffff',
    textColor: '#000000',
    primaryColor: '#f97316',
    fontFamily: 'Arial, sans-serif',
    fontSize: 14,
    layout: 'single',
    footerText: 'Thank you for choosing our coffee shop!'
  });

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
          htmlContent: '<h1>Welcome to Our Coffee Shop!</h1><p>Thank you for joining us. Enjoy 10% off your first order!</p>',
          targetSegment: 'new',
          status: 'sent',
          recipients: 25,
          sent: 25,
          opened: 20,
          clicked: 15,
          createdAt: new Date().toISOString(),
          personalization: {
            useFirstName: true,
            useLastName: false,
            useTotalSpent: false,
            useTotalOrders: false,
            useLastOrderDate: false,
            useFavoriteItems: false,
            customFields: []
          }
        },
        {
          id: '2',
          name: 'VIP Customer Appreciation',
          type: 'email',
          subject: 'Exclusive VIP Offer',
          content: 'As a valued VIP customer, enjoy 20% off your next order!',
          htmlContent: '<h1>Exclusive VIP Offer</h1><p>As a valued VIP customer, enjoy 20% off your next order!</p>',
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

      // Load email templates
      setTemplates([
        {
          id: '1',
          name: 'Welcome New Customer',
          category: 'welcome',
          subject: 'Welcome to {{companyName}}, {{firstName}}!',
          htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
              <div style="background: #f97316; color: white; padding: 20px; text-align: center;">
                <h1>Welcome to {{companyName}}!</h1>
              </div>
              <div style="padding: 30px;">
                <h2>Hello {{firstName}},</h2>
                <p>Thank you for joining our coffee family! We're excited to have you as part of our community.</p>
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <h3>🎉 Your Welcome Gift</h3>
                  <p>Enjoy <strong>10% off</strong> your first order with code: <code>WELCOME10</code></p>
                </div>
                <p>Visit us soon and discover our amazing selection of coffee, pastries, and more!</p>
                <div style="text-align: center; margin: 30px 0;">
                  <a href="{{websiteUrl}}" style="background: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Visit Our Shop</a>
                </div>
              </div>
              <div style="background: #f8f9fa; padding: 20px; text-align: center; color: #666;">
                <p>{{footerText}}</p>
              </div>
            </div>
          `,
          preview: 'Welcome email with discount code and company branding',
          variables: ['firstName', 'companyName', 'websiteUrl', 'footerText'],
          isCustom: false,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          name: 'Promotion Sale',
          category: 'promotion',
          subject: '🔥 Flash Sale: {{discount}}% Off Everything!',
          htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
              <div style="background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 30px; text-align: center;">
                <h1>🔥 FLASH SALE</h1>
                <h2>{{discount}}% OFF EVERYTHING!</h2>
                <p>Limited time only - {{saleEndDate}}</p>
              </div>
              <div style="padding: 30px;">
                <h3>Don't miss out, {{firstName}}!</h3>
                <p>This is your chance to stock up on all your favorites at an incredible price.</p>
                <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
                  <p><strong>Use code:</strong> <code>{{promoCode}}</code></p>
                  <p><strong>Valid until:</strong> {{saleEndDate}}</p>
                </div>
                <div style="text-align: center; margin: 30px 0;">
                  <a href="{{shopUrl}}" style="background: #f97316; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; font-size: 18px;">Shop Now</a>
                </div>
              </div>
            </div>
          `,
          preview: 'Flash sale promotion with discount and urgency',
          variables: ['firstName', 'discount', 'saleEndDate', 'promoCode', 'shopUrl'],
          isCustom: false,
          createdAt: new Date().toISOString()
        },
        {
          id: '3',
          name: 'VIP Exclusive Offer',
          category: 'vip',
          subject: 'Exclusive VIP Offer Just for You, {{firstName}}',
          htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
              <div style="background: #1f2937; color: #fbbf24; padding: 20px; text-align: center;">
                <h1>⭐ VIP EXCLUSIVE ⭐</h1>
              </div>
              <div style="padding: 30px;">
                <h2>Dear {{firstName}},</h2>
                <p>As one of our valued VIP customers, you've spent over ${{totalSpent}} with us! We truly appreciate your loyalty.</p>
                <div style="background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
                  <h3>🎁 Your Exclusive VIP Gift</h3>
                  <p style="font-size: 24px; margin: 10px 0;"><strong>{{vipDiscount}}% OFF</strong></p>
                  <p>Plus free shipping on orders over $50</p>
                  <p><strong>Code:</strong> <code>{{vipCode}}</code></p>
                </div>
                <p>This offer is exclusively for our VIP members and expires on {{expiryDate}}.</p>
                <div style="text-align: center; margin: 30px 0;">
                  <a href="{{shopUrl}}" style="background: #1f2937; color: #fbbf24; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Claim Your VIP Offer</a>
                </div>
              </div>
            </div>
          `,
          preview: 'VIP exclusive offer with personalized spending data',
          variables: ['firstName', 'totalSpent', 'vipDiscount', 'vipCode', 'expiryDate', 'shopUrl'],
          isCustom: false,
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
        htmlContent: newCampaign.htmlContent || newCampaign.content,
        template: selectedTemplate?.id,
        targetSegment: newCampaign.targetSegment || 'all',
        status: 'draft',
        recipients: getSegmentStats(newCampaign.targetSegment || 'all'),
        sent: 0,
        opened: 0,
        clicked: 0,
        createdAt: new Date().toISOString(),
        personalization,
        design
      };
      
      setCampaigns([...campaigns, campaign]);
      setNewCampaign({});
      setSelectedTemplate(null);
      setIsCreating(false);
    }
  };

  const handleEditCampaign = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setNewCampaign(campaign);
    setPersonalization(campaign.personalization || personalization);
    setDesign(campaign.design || design);
    setIsEditing(true);
  };

  const handleUpdateCampaign = () => {
    if (editingCampaign && newCampaign.name && newCampaign.subject && newCampaign.content) {
      const updatedCampaign: Campaign = {
        ...editingCampaign,
        ...newCampaign,
        htmlContent: newCampaign.htmlContent || newCampaign.content,
        personalization,
        design
      };
      
      setCampaigns(campaigns.map(c => c.id === editingCampaign.id ? updatedCampaign : c));
      setEditingCampaign(null);
      setNewCampaign({});
      setIsEditing(false);
    }
  };

  const handleUseTemplate = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setNewCampaign({
      ...newCampaign,
      subject: template.subject,
      content: template.htmlContent,
      htmlContent: template.htmlContent
    });
  };

  const insertPersonalizationVariable = (variable: string) => {
    const currentContent = newCampaign.content || '';
    const newContent = currentContent + `{{${variable}}}`;
    setNewCampaign({ ...newCampaign, content: newContent });
  };

  const generatePreview = () => {
    if (!newCampaign.htmlContent) return '';
    
    let preview = newCampaign.htmlContent;
    
    // Replace common variables with sample data
    const sampleData = {
      firstName: 'John',
      lastName: 'Doe',
      companyName: 'Coffee Corner',
      websiteUrl: 'https://coffeecorner.com',
      shopUrl: 'https://coffeecorner.com/shop',
      totalSpent: '250',
      totalOrders: '15',
      lastOrderDate: '2024-01-15',
      favoriteItems: 'Cappuccino, Croissant',
      discount: '20',
      saleEndDate: 'January 31, 2024',
      promoCode: 'SAVE20',
      vipDiscount: '25',
      vipCode: 'VIP25',
      expiryDate: 'February 15, 2024',
      footerText: design.footerText
    };

    Object.entries(sampleData).forEach(([key, value]) => {
      preview = preview.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });

    return preview;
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
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 group"
            >
              <Mail className="h-4 w-4 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 group-hover:text-amber-300" />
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
                        <button 
                          onClick={() => handleEditCampaign(campaign)}
                          className="p-1 text-blue-600 hover:text-blue-700 group" 
                          title="Edit"
                        >
                          <MessageSquare className="h-4 w-4 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <button className="p-1 text-green-600 hover:text-green-700 group" title="Send">
                          <Send className="h-4 w-4 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <button className="p-1 text-purple-600 hover:text-purple-700 group" title="Analytics">
                          <Target className="h-4 w-4 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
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
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 group">
              <Bell className="h-4 w-4 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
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
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-card-foreground">Email Templates</h3>
            <button
              onClick={() => setIsCreating(true)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 group"
            >
              <Plus className="h-4 w-4 group-hover:scale-110 group-hover:rotate-90 transition-transform duration-300 group-hover:text-amber-300" />
              Create Custom Template
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <div key={template.id} className="bg-card p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      {template.category === 'welcome' && <User className="h-5 w-5 text-primary" />}
                      {template.category === 'promotion' && <Percent className="h-5 w-5 text-primary" />}
                      {template.category === 'vip' && <Star className="h-5 w-5 text-primary" />}
                      {template.category === 'event' && <CalendarIcon className="h-5 w-5 text-primary" />}
                      {template.category === 'birthday' && <GiftIcon className="h-5 w-5 text-primary" />}
                      {template.category === 'reengagement' && <Zap className="h-5 w-5 text-primary" />}
                      {template.category === 'newsletter' && <MailIcon className="h-5 w-5 text-primary" />}
                    </div>
                    <div>
                      <h4 className="font-medium">{template.name}</h4>
                      <span className="text-xs text-muted-foreground capitalize">{template.category}</span>
                    </div>
                  </div>
                  {template.isCustom && (
                    <button className="text-red-500 hover:text-red-700 p-1 group">
                      <Trash2 className="h-4 w-4 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
                    </button>
                  )}
                </div>
                
                <p className="text-sm text-muted-foreground mb-3">{template.preview}</p>
                
                <div className="mb-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Subject:</p>
                  <p className="text-sm bg-muted/50 p-2 rounded text-foreground">{template.subject}</p>
                </div>
                
                <div className="mb-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Variables:</p>
                  <div className="flex flex-wrap gap-1">
                    {template.variables.map((variable) => (
                      <span key={variable} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                        {`{{${variable}}}`}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUseTemplate(template)}
                    className="flex-1 px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm flex items-center justify-center gap-1 group"
                  >
                    <Copy className="h-3 w-3 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
                    Use Template
                  </button>
                  <button className="px-3 py-2 border border-muted-foreground/30 rounded-lg hover:bg-muted transition-colors group">
                    <Eye className="h-4 w-4 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 group-hover:text-amber-300" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create/Edit Campaign Modal */}
      {(isCreating || isEditing) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg shadow-lg w-full max-w-6xl h-[90vh] flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-muted-foreground/20">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-card-foreground">
                  {isEditing ? 'Edit Campaign' : 'Create New Campaign'}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditorMode('visual')}
                    className={`px-3 py-1 rounded text-sm group ${editorMode === 'visual' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
                  >
                    <Type className="h-4 w-4 inline mr-1 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 group-hover:text-amber-300" />
                    Visual
                  </button>
                  <button
                    onClick={() => setEditorMode('html')}
                    className={`px-3 py-1 rounded text-sm group ${editorMode === 'html' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
                  >
                    <Code className="h-4 w-4 inline mr-1 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
                    HTML
                  </button>
                  <button
                    onClick={() => setEditorMode('preview')}
                    className={`px-3 py-1 rounded text-sm group ${editorMode === 'preview' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
                  >
                    <Eye className="h-4 w-4 inline mr-1 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 group-hover:text-amber-300" />
                    Preview
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 flex min-h-0">
              {/* Left Panel - Campaign Settings */}
              <div className="w-1/3 border-r border-muted-foreground/20 p-6 overflow-y-auto">
                <div className="space-y-6">
                  {/* Basic Settings */}
                  <div>
                    <h4 className="font-medium text-card-foreground mb-3">Campaign Settings</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Campaign Name</label>
                        <input
                          type="text"
                          value={newCampaign.name || ''}
                          onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                          className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                          placeholder="Enter campaign name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Subject Line</label>
                        <input
                          type="text"
                          value={newCampaign.subject || ''}
                          onChange={(e) => setNewCampaign({ ...newCampaign, subject: e.target.value })}
                          className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                          placeholder="Enter subject line"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Target Segment</label>
                        <select
                          value={newCampaign.targetSegment || 'all'}
                          onChange={(e) => setNewCampaign({ ...newCampaign, targetSegment: e.target.value })}
                          className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                        >
                          <option value="all">All Customers ({getSegmentStats('all')})</option>
                          <option value="new">New Customers ({getSegmentStats('new')})</option>
                          <option value="vip">VIP Customers ({getSegmentStats('vip')})</option>
                          <option value="regular">Regular Customers ({getSegmentStats('regular')})</option>
                          <option value="at-risk">At-Risk Customers ({getSegmentStats('at-risk')})</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Personalization */}
                  <div>
                    <h4 className="font-medium text-card-foreground mb-3">Personalization</h4>
                    <div className="space-y-3">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={personalization.useFirstName}
                          onChange={(e) => setPersonalization({ ...personalization, useFirstName: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm">Use First Name</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={personalization.useLastName}
                          onChange={(e) => setPersonalization({ ...personalization, useLastName: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm">Use Last Name</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={personalization.useTotalSpent}
                          onChange={(e) => setPersonalization({ ...personalization, useTotalSpent: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm">Use Total Spent</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={personalization.useTotalOrders}
                          onChange={(e) => setPersonalization({ ...personalization, useTotalOrders: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm">Use Total Orders</span>
                      </label>
                    </div>
                  </div>

                  {/* Design Settings */}
                  <div>
                    <h4 className="font-medium text-card-foreground mb-3">Design</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Primary Color</label>
                        <input
                          type="color"
                          value={design.primaryColor}
                          onChange={(e) => setDesign({ ...design, primaryColor: e.target.value })}
                          className="w-full h-10 border border-muted-foreground/30 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Font Family</label>
                        <select
                          value={design.fontFamily}
                          onChange={(e) => setDesign({ ...design, fontFamily: e.target.value })}
                          className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                        >
                          <option value="Arial, sans-serif">Arial</option>
                          <option value="Georgia, serif">Georgia</option>
                          <option value="Helvetica, sans-serif">Helvetica</option>
                          <option value="Times New Roman, serif">Times New Roman</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Panel - Email Editor */}
              <div className="flex-1 flex flex-col min-h-0">
                {editorMode === 'visual' && (
                  <div className="flex-1 p-6">
                    <div className="h-full flex flex-col">
                      <div className="flex items-center gap-2 mb-4">
                        <button className="p-2 hover:bg-muted rounded group">
                          <Bold className="h-4 w-4 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <button className="p-2 hover:bg-muted rounded group">
                          <Italic className="h-4 w-4 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <button className="p-2 hover:bg-muted rounded group">
                          <Underline className="h-4 w-4 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <div className="w-px h-6 bg-muted-foreground/20 mx-2"></div>
                        <button className="p-2 hover:bg-muted rounded group">
                          <AlignLeft className="h-4 w-4 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <button className="p-2 hover:bg-muted rounded group">
                          <AlignCenter className="h-4 w-4 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <button className="p-2 hover:bg-muted rounded group">
                          <AlignRight className="h-4 w-4 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <div className="w-px h-6 bg-muted-foreground/20 mx-2"></div>
                        <button className="p-2 hover:bg-muted rounded group">
                          <Link className="h-4 w-4 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                        <button className="p-2 hover:bg-muted rounded group">
                          <Image className="h-4 w-4 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
                        </button>
                      </div>
                      <textarea
                        value={newCampaign.content || ''}
                        onChange={(e) => setNewCampaign({ ...newCampaign, content: e.target.value, htmlContent: e.target.value })}
                        className="flex-1 w-full px-4 py-3 border border-muted-foreground/30 rounded-lg bg-background text-foreground resize-none"
                        placeholder="Start writing your email content here..."
                        style={{ fontFamily: design.fontFamily, fontSize: `${design.fontSize}px` }}
                      />
                    </div>
                  </div>
                )}

                {editorMode === 'html' && (
                  <div className="flex-1 p-6">
                    <textarea
                      value={newCampaign.htmlContent || ''}
                      onChange={(e) => setNewCampaign({ ...newCampaign, htmlContent: e.target.value })}
                      className="w-full h-full px-4 py-3 border border-muted-foreground/30 rounded-lg bg-background text-foreground font-mono text-sm resize-none"
                      placeholder="Enter HTML content here..."
                    />
                  </div>
                )}

                {editorMode === 'preview' && (
                  <div className="flex-1 p-6 overflow-y-auto">
                    <div className="max-w-2xl mx-auto">
                      <div 
                        className="border border-muted-foreground/20 rounded-lg overflow-hidden"
                        dangerouslySetInnerHTML={{ __html: generatePreview() }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-muted-foreground/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsCreating(false);
                    setIsEditing(false);
                    setNewCampaign({});
                    setSelectedTemplate(null);
                  }}
                  className="px-4 py-2 border border-muted-foreground/30 rounded-lg hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button className="px-4 py-2 border border-muted-foreground/30 rounded-lg hover:bg-muted transition-colors flex items-center gap-2 group">
                  <Save className="h-4 w-4 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 group-hover:text-amber-300" />
                  Save Draft
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={isEditing ? handleUpdateCampaign : handleCreateCampaign}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 group"
                >
                  <Send className="h-4 w-4 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 group-hover:text-amber-300" />
                  {isEditing ? 'Update Campaign' : 'Create Campaign'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerCommunication;
