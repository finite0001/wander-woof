import { ReactNode, Component, ErrorInfo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Shield, Radar, FileText, Home, MessageSquare, Ticket, FileCode, Megaphone, LayoutDashboard, Mail, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useUnreadCount } from "@/hooks/use-unread-count";
import { Badge } from "@/components/ui/badge";

const adminNavItems = [
  { title: "Unified Dashboard", url: "/unified", icon: LayoutDashboard },
  { title: "Submissions", url: "/review", icon: FileText },
  { title: "Regulation Monitor", url: "/monitor", icon: Radar },
  { title: "Contact Messages", url: "/admin/contact-messages", icon: Mail },
];

const commsNavItems = [
  { title: "Inbox", url: "/comms", icon: MessageSquare, showBadge: true },
  { title: "Tickets", url: "/comms/tickets", icon: Ticket },
  { title: "Templates", url: "/comms/templates", icon: FileCode },
  { title: "Campaigns", url: "/comms/campaigns", icon: Megaphone },
];

function AdminSidebarContent() {
  const location = useLocation();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const { data: unreadCount } = useUnreadCount();

  const isActive = (path: string) => location.pathname === path;

  return (
    <Sidebar collapsible="icon" className="border-r bg-sidebar">
      <SidebarContent className="pt-4">
        <SidebarGroup>
          <SidebarGroupLabel className={cn(isCollapsed && "sr-only")}>
            Admin Panel
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    tooltip={item.title}
                  >
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className={cn(isCollapsed && "sr-only")}>
            Communications
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {commsNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    tooltip={item.title}
                  >
                    <Link to={item.url} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      <span className="flex-1">{item.title}</span>
                      {item.showBadge && unreadCount && unreadCount > 0 ? (
                        <Badge variant="destructive" className="h-5 min-w-5 px-1 text-xs justify-center">
                          {unreadCount}
                        </Badge>
                      ) : null}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Back to Home">
                  <Link to="/">
                    <Home className="h-4 w-4" />
                    <span>Back to Home</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

type AdminLayoutProps = {
  children: ReactNode;
  title: string;
  description?: string;
};

export function AdminLayout({ children, title, description }: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <SidebarProvider defaultOpen={true}>
        <div className="flex flex-1 w-full mt-16">
          <AdminSidebarContent />
          
          <main id="main-content" className="flex-1 flex flex-col min-w-0">
            <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="flex items-center gap-4 px-6 py-4">
                <SidebarTrigger className="-ml-2 h-9 w-9 border bg-background hover:bg-accent" />
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <div>
                    <h1 className="text-xl font-semibold text-foreground">{title}</h1>
                    {description && (
                      <p className="text-sm text-muted-foreground">{description}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
      
      <Footer />
    </div>
  );
}
