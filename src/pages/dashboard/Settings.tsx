import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  User,
  Key,
  Bell,
  Shield,
  CreditCard,
  Building,
  Copy,
  RefreshCw,
  Eye,
  EyeOff,
  Loader2,
  Check,
  Zap,
  Crown,
  Link as LinkIcon,
  MessageSquare,
  Phone,
  Hash,
  Database,
  Monitor,
  Smartphone,
  Laptop,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

interface Profile {
  full_name: string | null;
  company_name: string | null;
  plan: string;
}

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Profile>({
    full_name: user?.displayName || '',
    company_name: 'BWavAI Inc.',
    plan: 'pro',
  });

  // API Key state
  const [apiKey, setApiKey] = useState('bw_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx');
  const [showApiKey, setShowApiKey] = useState(false);
  const [copied, setCopied] = useState(false);

  // Integrations state
  const [connected, setConnected] = useState<Record<string, boolean>>({
    salesforce: false,
    zendesk: false,
    hubspot: false,
    twilio: true,
    genesys: false,
    slack: true,
  });

  const [connectingId, setConnectingId] = useState<string | null>(null);

  // Security dialogs
  const [twoFactorDialog, setTwoFactorDialog] = useState(false);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [sessionsDialog, setSessionsDialog] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  // Notifications
  const [notifications, setNotifications] = useState({
    email: true,
    callAlerts: true,
    weeklyReport: true,
    systemUpdates: false,
  });

  useEffect(() => {
    if (user) {
      // Initialize profile from Firebase user
      setProfile(prev => ({
        ...prev,
        full_name: user.displayName || '',
      }));
    }
  }, [user]);

  async function saveProfile() {
    if (!user) return;

    setSaving(true);
    try {
      // Update Firebase Auth profile
      await updateProfile(user, {
        displayName: profile.full_name || undefined,
      });

      // Force reload to ensure changes persist
      await user.reload();

      setSaving(false);
      toast({
        title: 'Profile updated successfully!',
        description: 'Your changes have been saved.'
      });
    } catch (error) {
      setSaving(false);
      toast({
        title: 'Update failed',
        description: 'Could not save profile changes.',
        variant: 'destructive'
      });
    }
  }

  const handlePasswordChange = async () => {
    if (!user) return;

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Passwords do not match',
        variant: 'destructive'
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: 'Password too short',
        description: 'Password must be at least 6 characters',
        variant: 'destructive'
      });
      return;
    }

    setChangingPassword(true);
    try {
      // Re-authenticate user first
      const credential = EmailAuthProvider.credential(
        user.email!,
        currentPassword
      );
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      setChangingPassword(false);
      setPasswordDialog(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast({
        title: 'Password updated',
        description: 'Your password has been changed successfully.'
      });
    } catch (error: any) {
      setChangingPassword(false);
      toast({
        title: 'Password change failed',
        description: error.code === 'auth/wrong-password'
          ? 'Current password is incorrect'
          : 'Could not update password',
        variant: 'destructive'
      });
    }
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: 'API key copied to clipboard' });
  };

  const regenerateApiKey = () => {
    const newKey = `bw_live_${Math.random().toString(36).substring(2, 34)}`;
    setApiKey(newKey);
    toast({ title: 'New API key generated' });
  };

  const plans = [
    {
      name: 'Starter',
      price: '$49',
      period: '/month',
      features: ['5,000 voice generations', '2 call flows', 'Basic analytics', 'Email support'],
      current: profile.plan === 'starter',
    },
    {
      name: 'Pro',
      price: '$149',
      period: '/month',
      features: [
        '25,000 voice generations',
        '10 call flows',
        'Advanced analytics',
        'Priority support',
        'Custom voices',
      ],
      current: profile.plan === 'pro',
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      features: [
        'Unlimited generations',
        'Unlimited call flows',
        'Full API access',
        'Dedicated support',
        'SLA guarantee',
        'Custom integrations',
      ],
      current: profile.plan === 'enterprise',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-8 w-full max-w-full overflow-hidden">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold">Settings</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="w-full flex justify-start h-auto p-1 bg-muted/50 overflow-x-auto overflow-y-hidden no-scrollbar whitespace-nowrap">
          <TabsTrigger value="profile" className="flex-shrink-0">
            <User className="h-4 w-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="api" className="flex-shrink-0">
            <Key className="h-4 w-4 mr-2" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex-shrink-0">
            <LinkIcon className="h-4 w-4 mr-2" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex-shrink-0">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="billing" className="flex-shrink-0">
            <CreditCard className="h-4 w-4 mr-2" />
            Billing
          </TabsTrigger>
          <TabsTrigger value="security" className="flex-shrink-0">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal and company details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={profile.full_name || ''}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={user?.email || ''} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company Name</Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="company"
                      value={profile.company_name || ''}
                      onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                      placeholder="Acme Corp"
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Current Plan</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="capitalize">
                      {profile.plan}
                    </Badge>
                    <Button variant="link" className="p-0 h-auto">
                      Upgrade
                    </Button>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button onClick={saveProfile} disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">CRM Systems</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { id: 'salesforce', name: 'Salesforce', desc: 'Sync customer data and call logs', color: '#00A1E0' },
                  { id: 'zendesk', name: 'Zendesk', desc: 'Automate support tickets from calls', color: '#03363D' },
                  { id: 'hubspot', name: 'HubSpot', desc: 'Manage leads and call activities', color: '#FF7A59' },
                ].map((app) => (
                  <Card key={app.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div
                            className="h-12 w-12 rounded-xl flex items-center justify-center text-white"
                            style={{ backgroundColor: app.color }}
                          >
                            <span className="font-bold text-lg">{app.name[0]}</span>
                          </div>
                          {connected[app.id] ? (
                            <Badge className="bg-success">Connected</Badge>
                          ) : (
                            <Badge variant="secondary">Not Connected</Badge>
                          )}
                        </div>
                        <h4 className="font-semibold mb-1">{app.name}</h4>
                        <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{app.desc}</p>
                        <Button
                          variant={connected[app.id] ? "outline" : "default"}
                          className="w-full"
                          disabled={connectingId === app.id}
                          onClick={() => {
                            setConnectingId(app.id);
                            setTimeout(() => {
                              setConnected(prev => ({ ...prev, [app.id]: !prev[app.id] }));
                              setConnectingId(null);
                              toast({
                                title: connected[app.id] ? "Integration Disabled" : "Connected Successfully",
                                description: `${app.name} integration has been updated.`
                              });
                            }, 1500);
                          }}
                        >
                          {connectingId === app.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : connected[app.id] ? "Configure" : "Connect"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">Telephony & Contact Center</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 'twilio', name: 'Twilio', desc: 'Programmable voice and messaging infrastructure', color: '#F22F46' },
                  { id: 'genesys', name: 'Genesys Cloud', desc: 'Enterprise-grade contact center integration', color: '#FF4F19' },
                ].map((app) => (
                  <Card key={app.id} className="flex flex-col md:flex-row overflow-hidden">
                    <div
                      className="w-full md:w-32 flex items-center justify-center text-white py-6"
                      style={{ backgroundColor: app.color }}
                    >
                      <span className="font-bold text-3xl">{app.name[0]}</span>
                    </div>
                    <CardContent className="flex-1 p-6">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{app.name}</h4>
                        {connected[app.id] ? (
                          <Badge className="bg-success text-[10px] h-5">Live</Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] h-5">Disconnected</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">{app.desc}</p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={connected[app.id] ? "secondary" : "default"}
                          disabled={connectingId === app.id}
                          onClick={() => {
                            setConnectingId(app.id);
                            setTimeout(() => {
                              setConnected(prev => ({ ...prev, [app.id]: !prev[app.id] }));
                              setConnectingId(null);
                              toast({ title: "Updated connection" });
                            }, 1000);
                          }}
                        >
                          {connectingId === app.id ? <Loader2 className="h-3 w-3 animate-spin" /> : connected[app.id] ? "Manage" : "Setup Integration"}
                        </Button>
                        <Button size="sm" variant="ghost">View Specs</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">Communication</h3>
              </div>
              <Card>
                <CardContent className="flex items-center justify-between p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded bg-[#4A154B] flex items-center justify-center text-white">
                      <Hash className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-medium">Slack Notifications</h4>
                      <p className="text-sm text-muted-foreground">Get real-time alerts in your Slack channels</p>
                    </div>
                  </div>
                  <Switch
                    checked={connected.slack}
                    onCheckedChange={(val) => setConnected(prev => ({ ...prev, slack: val }))}
                  />
                </CardContent>
              </Card>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="api" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Keys</CardTitle>
              <CardDescription>
                Manage your API keys for integrating BWavAI with your systems
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Live API Key</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        type={showApiKey ? 'text' : 'password'}
                        value={apiKey}
                        readOnly
                        className="pr-10 font-mono"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full"
                        onClick={() => setShowApiKey(!showApiKey)}
                      >
                        {showApiKey ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <Button variant="outline" onClick={copyApiKey}>
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                    <Button variant="outline" onClick={regenerateApiKey}>
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Keep your API key secret. Do not share it publicly.
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">API Usage</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold">2,847</p>
                    <p className="text-sm text-muted-foreground">Requests today</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold">45,231</p>
                    <p className="text-sm text-muted-foreground">This month</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold">99.9%</p>
                    <p className="text-sm text-muted-foreground">Uptime</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold">45ms</p>
                    <p className="text-sm text-muted-foreground">Avg latency</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose how you want to be notified</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive updates via email
                    </p>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, email: checked })
                    }
                  />
                </div>
                <Separator />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-medium">Call Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Get notified about call flow issues
                    </p>
                  </div>
                  <Switch
                    checked={notifications.callAlerts}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, callAlerts: checked })
                    }
                  />
                </div>
                <Separator />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-medium">Weekly Report</p>
                    <p className="text-sm text-muted-foreground">
                      Receive weekly analytics summary
                    </p>
                  </div>
                  <Switch
                    checked={notifications.weeklyReport}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, weeklyReport: checked })
                    }
                  />
                </div>
                <Separator />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-medium">System Updates</p>
                    <p className="text-sm text-muted-foreground">
                      News about new features and updates
                    </p>
                  </div>
                  <Switch
                    checked={notifications.systemUpdates}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, systemUpdates: checked })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {plans.map((plan, index) => (
              <Card
                key={index}
                className={`relative ${plan.popular ? 'ring-2 ring-primary' : ''
                  } ${plan.current ? 'bg-primary/5' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary">
                      <Crown className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pt-8">
                  <CardTitle>{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-success" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.current ? 'outline' : 'default'}
                    disabled={plan.current}
                    onClick={() => {
                      if (!plan.current) {
                        window.open('https://bwavai.com/pricing', '_blank');
                      }
                    }}
                  >
                    {plan.current ? 'Current Plan' : 'Upgrade'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Usage This Month</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Voice Generations</span>
                    <span>3,245 / 5,000</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: '65%' }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>API Calls</span>
                    <span>45,231 / 100,000</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-chart-2 rounded-full"
                      style={{ width: '45%' }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Manage your account security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-muted/50 gap-4">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Two-Factor Authentication</p>
                      <p className="text-sm text-muted-foreground">
                        Add an extra layer of security
                      </p>
                    </div>
                  </div>
                  <Dialog open={twoFactorDialog} onOpenChange={setTwoFactorDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full sm:w-auto">Enable</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[90vw] sm:max-w-md rounded-lg">
                      <DialogHeader>
                        <DialogTitle>Enable Two-Factor Authentication</DialogTitle>
                        <DialogDescription>
                          Secure your account with 2FA using an authenticator app
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="text-center space-y-2">
                          <div className="inline-block p-4 bg-white rounded-lg">
                            <div className="h-32 w-32 bg-muted flex items-center justify-center">
                              <p className="text-xs text-muted-foreground">QR Code</p>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">Scan this QR code with your authenticator app</p>
                        </div>
                        <div className="space-y-2">
                          <Label>Verification Code</Label>
                          <Input placeholder="Enter 6-digit code" maxLength={6} />
                        </div>
                      </div>
                      <DialogFooter className="flex-col sm:flex-row gap-2">
                        <Button variant="outline" onClick={() => setTwoFactorDialog(false)} className="w-full sm:w-auto">Cancel</Button>
                        <Button onClick={() => {
                          setTwoFactorDialog(false);
                          toast({ title: '2FA enabled successfully!' });
                        }} className="w-full sm:w-auto">Verify & Enable</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-muted/50 gap-4">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Key className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Change Password</p>
                      <p className="text-sm text-muted-foreground">
                        Update your account password
                      </p>
                    </div>
                  </div>
                  <Dialog open={passwordDialog} onOpenChange={setPasswordDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full sm:w-auto">Update</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[90vw] sm:max-w-md rounded-lg">
                      <DialogHeader>
                        <DialogTitle>Change Password</DialogTitle>
                        <DialogDescription>
                          Enter your current password and choose a new one
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label>Current Password</Label>
                          <Input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Enter current password"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>New Password</Label>
                          <Input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password (min 6 characters)"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Confirm New Password</Label>
                          <Input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setPasswordDialog(false)}>Cancel</Button>
                        <Button onClick={handlePasswordChange} disabled={changingPassword}>
                          {changingPassword ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            'Update Password'
                          )}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Active Sessions</p>
                      <p className="text-sm text-muted-foreground">
                        Manage your active login sessions
                      </p>
                    </div>
                  </div>
                  <Dialog open={sessionsDialog} onOpenChange={setSessionsDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline">View All</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[600px]">
                      <DialogHeader>
                        <DialogTitle>Active Sessions</DialogTitle>
                        <DialogDescription>
                          Manage devices where you're currently signed in
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-3 py-4 max-h-[400px] overflow-y-auto">
                        <div className="flex items-center justify-between p-3 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <Monitor className="h-5 w-5 text-primary" />
                            <div>
                              <p className="font-medium text-sm">Windows PC - Chrome</p>
                              <p className="text-xs text-muted-foreground">Current session • Last active: Now</p>
                            </div>
                          </div>
                          <Badge>Active</Badge>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <Smartphone className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-sm">iPhone 14 - Safari</p>
                              <p className="text-xs text-muted-foreground">Last active: 2 hours ago</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <Laptop className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-sm">MacBook Pro - Firefox</p>
                              <p className="text-xs text-muted-foreground">Last active: Yesterday</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="destructive" onClick={() => {
                          toast({ title: 'All other sessions terminated' });
                          setSessionsDialog(false);
                        }}>Sign Out All Other Sessions</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
