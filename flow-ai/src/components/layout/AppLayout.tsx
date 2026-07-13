import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useLogout } from "@workspace/api-client-react";
import { LayoutDashboard, Zap, Book, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { logout, user } = useAuth();
  const [, setLocation] = useLocation();
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (e) {
      // ignore
    } finally {
      logout();
      setLocation("/login");
    }
  };

  const NavLinks = () => (
    <>
      <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-white/5 transition-colors">
        <LayoutDashboard className="w-4 h-4 text-primary" />
        Dashboard
      </Link>
      <Link href="/workflow/new" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-white/5 transition-colors">
        <Zap className="w-4 h-4 text-primary" />
        New Workflow
      </Link>
      <Link href="/docs" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-white/5 transition-colors">
        <Book className="w-4 h-4 text-primary" />
        Documentation
      </Link>
    </>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row w-full">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-white/10 bg-card">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-primary rounded shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
          <span className="font-bold tracking-wider">FlowAI</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 bg-card border-r border-white/10 p-0 flex flex-col">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
                <span className="font-bold tracking-wider">FlowAI</span>
              </div>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              <NavLinks />
            </nav>
            <div className="p-4 border-t border-white/10">
              <p className="text-xs text-muted-foreground mb-4 truncate px-3">{user?.email}</p>
              <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-white" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 flex-col bg-card border-r border-white/10 h-screen sticky top-0">
        <div className="p-6 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
            <span className="font-bold tracking-wider">FlowAI</span>
          </Link>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <NavLinks />
        </nav>

        <div className="p-4 border-t border-white/10">
          <p className="text-xs text-muted-foreground mb-4 truncate px-3">{user?.email}</p>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-white" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}
