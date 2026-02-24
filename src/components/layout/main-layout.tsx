'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/components/providers/app-provider';
import { 
  LayoutDashboard, 
  Gem, 
  Users, 
  Hammer, 
  Package, 
  ShoppingCart, 
  Wallet, 
  BarChart3,
  Menu,
  X,
  LogOut,
  Bell,
  Sun,
  Moon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useApp();
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Designs', path: '/designs', icon: Gem },
    { name: 'Employees', path: '/employees', icon: Users },
    { name: 'Daily Work', path: '/daily-work', icon: Hammer },
    { name: 'Orders', path: '/orders', icon: Package },
    { name: 'Purchases', path: '/purchases', icon: ShoppingCart },
    { name: 'Expenses', path: '/expenses', icon: Wallet },
    { name: 'Reports', path: '/reports', icon: BarChart3 },
  ];

  const getPageTitle = () => {
    const item = navItems.find(item => item.path === pathname);
    return item ? item.name : 'StoneLedger';
  };

  const NavContent = ({ mobile = false, onClick }: { mobile?: boolean, onClick?: () => void }) => (
    <>
      <div className="pt-4 px-4 pb-0 flex items-center justify-center">
        <div className={cn("flex items-center gap-3", !isSidebarOpen && !mobile && "justify-center")}>
          <div className={cn("relative shrink-0 transition-all duration-300", 
            (!isSidebarOpen && !mobile) ? "w-10 h-10" : "w-40 h-40"
          )}>
             <Image 
               src="/logo.png" 
               alt="StoneLedger Logo" 
               fill 
               className="object-contain"
               priority
             />
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 pb-4 pt-1 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={onClick}
              className={cn(
                "flex items-center gap-4 px-4 py-3 rounded-xl transition-all",
                isActive 
                  ? "bg-primary/5 dark:bg-primary/10 text-primary font-semibold" 
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200",
                !isSidebarOpen && !mobile && "justify-center px-0"
              )}
              title={item.name}
            >
              <item.icon size={20} />
              {(isSidebarOpen || mobile) && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-50 dark:border-slate-700">
        <button 
          className={cn(
            "w-full flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all",
            !isSidebarOpen && !mobile && "justify-center px-0"
          )}
        >
          <LogOut size={20} />
          {(isSidebarOpen || mobile) && <span className="font-semibold">Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          "bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-all duration-300 hidden md:flex flex-col fixed h-full z-40 shadow-sm",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <NavContent />
      </aside>

      {/* Main Content Area */}
      <main className={cn(
        "flex-1 flex flex-col transition-all duration-300 w-full",
        isSidebarOpen ? "md:ml-64" : "md:ml-20"
      )}>
        {/* Header */}
        <header className="h-16 md:h-20 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 md:px-8 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-4">
            {/* Mobile Menu Trigger */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden text-slate-500">
                  <Menu size={20} />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col h-full">
                  <NavContent mobile onClick={() => setIsMobileMenuOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>

            {/* Desktop Toggle */}
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="hidden md:flex text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </Button>
            
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate max-w-[150px] md:max-w-none">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
             <Button 
                variant="ghost" 
                size="icon"
                onClick={toggleTheme}
                className="text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl w-9 h-9 md:w-10 md:h-10"
                title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
             >
                {theme === 'light' ? <Moon size={18} className="md:w-5 md:h-5" /> : <Sun size={18} className="md:w-5 md:h-5" />}
             </Button>
             
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl w-9 h-9 md:w-10 md:h-10">
                    <Bell size={18} className="md:w-5 md:h-5" />
                    <span className="absolute top-2 right-2 w-1.5 h-1.5 md:w-2 md:h-2 bg-accent rounded-full border-2 border-white dark:border-slate-800"></span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="py-3">
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-medium">New Order #1234</p>
                      <p className="text-xs text-slate-500">2 minutes ago</p>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
             </DropdownMenu>

             <div className="flex items-center gap-3 pl-2 md:pl-4 border-l border-slate-200 dark:border-slate-700 ml-1 md:ml-2">
               <div className="text-right hidden sm:block">
                 <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Factory Owner</p>
                 <p className="text-xs text-slate-500 dark:text-slate-400">Admin Account</p>
               </div>
               <Avatar className="h-8 w-8 md:h-10 md:w-10 border-2 border-slate-100 dark:border-slate-700">
                 <AvatarImage src="https://picsum.photos/seed/admin/100/100" />
                 <AvatarFallback>AD</AvatarFallback>
               </Avatar>
             </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-4 md:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {children}
        </div>
      </main>
    </div>
  );
};
