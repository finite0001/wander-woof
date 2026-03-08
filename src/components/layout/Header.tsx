import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { PawPrint, Menu, User, LogOut, FileText, Shield, Radar, MessageSquare, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, signOut, isLoading } = useAuth();

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" },
    { to: "/pricing", label: "Pricing" },
    { to: "/contact", label: "Contact" },
    { to: "/intake", label: "Submit Case" },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <>
      {/* Skip to main content link for accessibility */}
      <a 
        href="#main-content" 
        className="skip-link"
      >
        Skip to main content
      </a>

      <header 
        className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border"
        role="banner"
      >
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
            aria-label="Wanderwoof - Go to homepage"
          >
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <PawPrint className="w-5 h-5 text-primary-foreground" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold text-foreground">Wanderwoof</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link 
                key={link.to}
                to={link.to} 
                className={cn(
                  "text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded px-2 py-1",
                  isActive(link.to) 
                    ? "text-foreground" 
                    : "text-muted-foreground hover:text-foreground"
                )}
                aria-current={isActive(link.to) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA / User Menu */}
          <div className="hidden md:flex items-center gap-2">
            <ThemeToggle />
            {user && <NotificationBell />}
            {!isLoading && (
              <>
                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="gap-2">
                        <User className="h-4 w-4" />
                        <span className="max-w-[120px] truncate">
                          {user.email?.split('@')[0]}
                        </span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem asChild>
                        <Link to="/my-submissions" className="flex items-center gap-2 cursor-pointer">
                          <FileText className="h-4 w-4" />
                          My Submissions
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/profile" className="flex items-center gap-2 cursor-pointer">
                          <User className="h-4 w-4" />
                          My Profile
                        </Link>
                      </DropdownMenuItem>
                      {isAdmin && (
                        <>
                          <DropdownMenuItem asChild>
                            <Link to="/review" className="flex items-center gap-2 cursor-pointer">
                              <Shield className="h-4 w-4" />
                              Admin Dashboard
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to="/comms" className="flex items-center gap-2 cursor-pointer">
                              <MessageSquare className="h-4 w-4" />
                              Communications
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to="/monitor" className="flex items-center gap-2 cursor-pointer">
                              <Radar className="h-4 w-4" />
                              Regulation Monitor
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to="/admin/contact-messages" className="flex items-center gap-2 cursor-pointer">
                              <Mail className="h-4 w-4" />
                              Contact Messages
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={handleSignOut}
                        className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <>
                    <Button asChild variant="ghost" size="sm">
                      <Link to="/auth">Login</Link>
                    </Button>
                    <Button asChild variant="default" size="sm">
                      <Link to="/intake">Start Certificate</Link>
                    </Button>
                  </>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden flex items-center gap-1">
            <ThemeToggle />
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  aria-label="Open menu"
                  aria-expanded={mobileMenuOpen}
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px]">
                <SheetHeader>
                  <SheetTitle className="text-left flex items-center gap-2">
                    <PawPrint className="w-5 h-5 text-primary" aria-hidden="true" />
                    Wanderwoof
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-2 mt-8" aria-label="Mobile navigation">
                  {navLinks.map((link) => (
                    <Link 
                      key={link.to}
                      to={link.to} 
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "text-lg font-medium px-4 py-3 rounded-lg transition-colors",
                        isActive(link.to) 
                          ? "bg-primary/10 text-foreground" 
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                      aria-current={isActive(link.to) ? "page" : undefined}
                    >
                      {link.label}
                    </Link>
                  ))}
                  
                  {user && (
                    <>
                      <div className="border-t mt-2 pt-2" />
                      <Link 
                        to="/my-submissions" 
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-lg font-medium px-4 py-3 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2"
                      >
                        <FileText className="h-5 w-5" />
                        My Submissions
                      </Link>
                      {isAdmin && (
                        <>
                          <Link 
                            to="/review" 
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-lg font-medium px-4 py-3 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2"
                          >
                            <Shield className="h-5 w-5" />
                            Admin Dashboard
                          </Link>
                          <Link 
                            to="/comms" 
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-lg font-medium px-4 py-3 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2"
                          >
                            <MessageSquare className="h-5 w-5" />
                            Communications
                          </Link>
                          <Link 
                            to="/monitor" 
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-lg font-medium px-4 py-3 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2"
                          >
                            <Radar className="h-5 w-5" />
                            Regulation Monitor
                          </Link>
                        </>
                      )}
                    </>
                  )}
                  
                  <div className="mt-4 pt-4 border-t space-y-2">
                    {user ? (
                      <Button 
                        variant="outline" 
                        className="w-full" 
                        size="lg"
                        onClick={() => {
                          handleSignOut();
                          setMobileMenuOpen(false);
                        }}
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Sign Out
                      </Button>
                    ) : (
                      <>
                        <Button asChild variant="outline" className="w-full" size="lg">
                          <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                            Login
                          </Link>
                        </Button>
                        <Button asChild className="w-full" size="lg">
                          <Link to="/intake" onClick={() => setMobileMenuOpen(false)}>
                            Start Certificate
                          </Link>
                        </Button>
                      </>
                    )}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
