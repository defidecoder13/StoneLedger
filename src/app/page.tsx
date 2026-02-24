'use client';

import React from 'react';
import { useApp } from '@/components/providers/app-provider';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Hammer, Package, Wallet, Banknote, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const { dailyWork, orders, expenses, employees, designs } = useApp();

  const today = new Date().toISOString().split('T')[0];
  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();

  const todayLabour = dailyWork
    .filter(w => w.date === today)
    .reduce((acc, w) => acc + w.amount, 0);

  const monthlyLabour = dailyWork
    .filter(w => {
      const d = new Date(w.date);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    })
    .reduce((acc, w) => acc + w.amount, 0);

  const pendingOrders = orders.filter(o => o.status === 'Pending').length;

  const monthlyExpenses = expenses
    .filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    })
    .reduce((acc, e) => acc + e.amount, 0);

  const recentWork = dailyWork.slice(0, 5);
  const recentOrders = orders.slice(0, 5);

  const getEmployeeName = (id: string) => employees.find(e => e.id === id)?.name || 'Unknown';
  const getDesignName = (id: string) => designs.find(d => d.id === id)?.name || 'Unknown';

  const stats = [
    { label: "Today's Labour", value: `₹${todayLabour.toLocaleString()}`, icon: Hammer, color: 'text-primary', bg: 'bg-primary/5' },
    { label: "Monthly Labour", value: `₹${monthlyLabour.toLocaleString()}`, icon: Banknote, color: 'text-accent-custom', bg: 'bg-accent/5' },
    { label: "Pending Orders", value: pendingOrders, icon: Package, color: 'text-blue-500', bg: 'bg-blue-500/5' },
    { label: "Monthly Expenses", value: `₹${monthlyExpenses.toLocaleString()}`, icon: Wallet, color: 'text-red-500', bg: 'bg-red-500/5' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="flex flex-col md:flex-row items-center md:items-center gap-2 md:gap-5 p-4 md:p-6 hover:translate-y-[-4px] transition-all duration-300 group border-none shadow-md hover:shadow-xl dark:shadow-slate-900/40">
            <div className={cn("p-2.5 md:p-4 rounded-xl md:rounded-2xl transition-transform duration-300 group-hover:scale-110", stat.bg, stat.color)}>
              <stat.icon className="w-5 h-5 md:w-7 md:h-7" />
            </div>
            <div className="text-center md:text-left">
              <p className="text-[10px] md:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-lg md:text-2xl font-black text-slate-900 dark:text-slate-100">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="flex flex-col gap-6 border-none shadow-md dark:shadow-slate-900/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/30 flex items-center justify-center text-primary">
                 <TrendingUp size={18} />
               </div>
               <CardTitle className="font-bold text-lg dark:text-slate-100">Production Log</CardTitle>
            </div>
            <button className="text-primary text-sm font-bold hover:underline">View Ledger</button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
                  <TableRow>
                    <TableHead className="uppercase text-xs font-bold tracking-wider whitespace-nowrap">Date</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider whitespace-nowrap">Employee</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider whitespace-nowrap">Design</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider whitespace-nowrap">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentWork.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="py-12 text-center text-slate-500 italic">No production recorded yet</TableCell></TableRow>
                  ) : (
                    recentWork.map((w) => (
                      <TableRow key={w.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                        <TableCell className="text-sm font-medium dark:text-slate-300 whitespace-nowrap">{w.date}</TableCell>
                        <TableCell className="text-sm dark:text-slate-400 whitespace-nowrap">{getEmployeeName(w.employeeId)}</TableCell>
                        <TableCell className="text-sm dark:text-slate-400 whitespace-nowrap">{getDesignName(w.designId)}</TableCell>
                        <TableCell className="text-sm font-bold text-primary whitespace-nowrap">₹{w.amount}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col gap-6 border-none shadow-md dark:shadow-slate-900/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-blue-500">
                 <Package size={18} />
               </div>
               <CardTitle className="font-bold text-lg dark:text-slate-100">Live Orders</CardTitle>
            </div>
            <button className="text-primary text-sm font-bold hover:underline">Manage All</button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
                  <TableRow>
                    <TableHead className="uppercase text-xs font-bold tracking-wider whitespace-nowrap">Client</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider whitespace-nowrap">Design</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider whitespace-nowrap">Qty</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider whitespace-nowrap">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="py-12 text-center text-slate-500 italic">No active orders found</TableCell></TableRow>
                  ) : (
                    recentOrders.map((o) => (
                      <TableRow key={o.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                        <TableCell className="text-sm font-medium dark:text-slate-300 whitespace-nowrap">{o.clientName}</TableCell>
                        <TableCell className="text-sm dark:text-slate-400 whitespace-nowrap">{getDesignName(o.designId)}</TableCell>
                        <TableCell className="text-sm dark:text-slate-400 whitespace-nowrap">{o.quantity}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          <Badge variant={o.status === 'Pending' ? 'destructive' : 'default'} className={cn(
                            o.status === 'Pending' ? "bg-amber-500 hover:bg-amber-600" : "bg-green-500 hover:bg-green-600"
                          )}>
                            {o.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
