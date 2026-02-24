'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/components/providers/app-provider';
import { Gem, ArrowLeft, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PublicDesignViewPage() {
  const params = useParams();
  const id = params.id as string;
  const { designs, theme, toggleTheme } = useApp();
  const design = designs.find(d => d.id === id);

  if (!design) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center transition-colors">
        <h1 className="text-4xl font-bold text-slate-800 dark:text-slate-100 mb-4 tracking-tight">Design Not Found</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium">The design link you followed is invalid or has been deleted.</p>
        <Link href="/" passHref>
          <Button variant="link" className="mt-8 text-primary font-bold flex items-center gap-2 hover:no-underline">
            <ArrowLeft size={20} /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
      <nav className="h-20 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between px-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Gem size={22} />
          </div>
          <h1 className="font-bold text-2xl tracking-tight text-primary">StoneLedger</h1>
        </div>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={toggleTheme}
          className="rounded-2xl h-12 w-12 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
        >
          {theme === 'light' ? <Moon size={22} /> : <Sun size={22} />}
        </Button>
      </nav>

      <main className="max-w-4xl mx-auto p-8 animate-in fade-in zoom-in-95 duration-700">
        <div className="space-y-10">
          <div className="aspect-video w-full rounded-[2.5rem] overflow-hidden shadow-2xl bg-slate-100 dark:bg-slate-900 ring-1 ring-slate-100 dark:ring-slate-800">
            <img 
              src={design.image} 
              alt={design.name} 
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" 
            />
          </div>
          
          <div className="text-center space-y-6">
            <div className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-black tracking-[0.2em] uppercase text-[10px]">
              Exclusive Fine Jewellery
            </div>
            <h2 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-slate-100 tracking-tighter">{design.name}</h2>
            <div className="h-1.5 w-24 bg-primary mx-auto rounded-full shadow-lg shadow-primary/20"></div>
            <p className="text-slate-500 dark:text-slate-400 text-lg font-medium italic">
              Added to vault on {new Date(design.date).toLocaleDateString('en-IN', { dateStyle: 'long' })}
            </p>
          </div>

          <div className="pt-20 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center gap-4 text-center">
             <p className="text-slate-400 dark:text-slate-600 text-xs font-bold tracking-[0.3em] uppercase">StoneLedger Digital Archive</p>
             <p className="text-slate-300 dark:text-slate-700 text-xs italic font-medium">&copy; {new Date().getFullYear()} Factory Owner Management System</p>
          </div>
        </div>
      </main>
    </div>
  );
}
