import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LayoutDashboard,
  Mic,
  GitBranch,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  ChevronDown,
  Bell,
  HelpCircle,
} from 'lucide-react';
import { WaveformAnimation } from '@/components/WaveformAnimation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/voice', label: 'Voice Generation', icon: Mic },
  { href: '/dashboard/call-flows', label: 'Call Flows', icon: GitBranch },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const getInitials = (email: string) => {
    return email?.slice(0, 2).toUpperCase() || 'U';
  };

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-20 flex items-center border-b border-sidebar-border relative px-4">
            <Link to="/dashboard" className="flex items-center justify-center flex-1 h-14 bg-white rounded-lg px-4">
              <img src="/logo.webp" alt="BWavAI Logo" className="h-10 w-auto object-contain" />
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden ml-auto text-sidebar-foreground hover:bg-sidebar-accent"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`sidebar-item ${active ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="glass-card rounded-lg p-4 bg-sidebar-accent/50">
              <div className="flex items-center gap-3 mb-3">
                <WaveformAnimation size="sm" barCount={5} />
                <span className="text-sm font-medium text-sidebar-foreground">API Status</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                <span className="text-xs text-sidebar-foreground/70">All systems operational</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Link to="/dashboard" className="lg:hidden flex items-center gap-2">
                <img src="/logo.webp" alt="Logo" className="h-8 w-8 object-contain" />
                <span className="text-base font-bold sm:inline hidden">BWavAI</span>
              </Link>
              <h1 className="text-sm sm:text-lg font-semibold border-l lg:border-none pl-2 lg:pl-0 border-border whitespace-nowrap overflow-hidden text-ellipsis max-w-[120px] sm:max-w-none">
                {navItems.find((item) => isActive(item.href))?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-[300px] overflow-y-auto">
                  <div className="px-2 py-3 text-sm hover:bg-accent cursor-pointer rounded-sm">
                    <p className="font-medium">New voice generated</p>
                    <p className="text-xs text-muted-foreground">Welcome Message completed • 2m ago</p>
                  </div>
                  <div className="px-2 py-3 text-sm hover:bg-accent cursor-pointer rounded-sm">
                    <p className="font-medium">Call flow updated</p>
                    <p className="text-xs text-muted-foreground">Support IVR saved • 15m ago</p>
                  </div>
                  <div className="px-2 py-3 text-sm hover:bg-accent cursor-pointer rounded-sm">
                    <p className="font-medium">System update</p>
                    <p className="text-xs text-muted-foreground">New features available • 1h ago</p>
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <HelpCircle className="h-5 w-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Help & Support</DialogTitle>
                  <DialogDescription>
                    Get help with BWavAI or contact our support team
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Quick Links</h4>
                    <div className="space-y-1">
                      <a href="#" className="block text-sm text-primary hover:underline">📚 Documentation</a>
                      <a href="#" className="block text-sm text-primary hover:underline">🎥 Video Tutorials</a>
                      <a href="#" className="block text-sm text-primary hover:underline">💬 Community Forum</a>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Contact Support</h4>
                    <p className="text-sm text-muted-foreground">Email: support@bwavai.com</p>
                    <p className="text-sm text-muted-foreground">Phone: +1 (555) 123-4567</p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">System Status</h4>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-success" />
                      <span className="text-sm">All systems operational</span>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {getInitials(user?.email || '')}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-4 w-4 text-muted-foreground hidden sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="font-medium">{user?.displayName || 'User'}</span>
                    <span className="text-xs text-muted-foreground">{user?.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/dashboard/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8 w-full overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
