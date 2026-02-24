'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/components/providers/app-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Download, IndianRupee, TrendingUp, TrendingDown, Users, Package, AlertCircle, FileText } from 'lucide-react';
import { OrderStatus } from '@/types';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';

// Dynamically load ApexCharts to avoid SSR issues
const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

export default function ReportsPage() {
  const { orders, purchases, expenses, dailyWork } = useApp();
  
  // Filter State
  const [dateFilter, setDateFilter] = useState('this_month'); // this_month, last_month, custom
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  // 1. DATA FILTERING LOGIC
  const filteredData = useMemo(() => {
    const now = new Date();
    let start = new Date(now.getFullYear(), now.getMonth(), 1);
    let end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    if (dateFilter === 'last_month') {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end = new Date(now.getFullYear(), now.getMonth(), 0);
    } else if (dateFilter === 'custom' && customStart && customEnd) {
      start = new Date(customStart);
      end = new Date(customEnd);
      end.setHours(23, 59, 59);
    } else if (dateFilter === 'all_time') {
       start = new Date('2020-01-01'); // Way back
    }

    const isInRange = (dateStr: string) => {
      const d = new Date(dateStr);
      return d >= start && d <= end;
    };

    return {
      orders: orders.filter(o => isInRange(o.deliveryDate)),
      purchases: purchases.filter(p => isInRange(p.date)),
      expenses: expenses.filter(e => isInRange(e.date)),
      dailyWork: dailyWork.filter(w => isInRange(w.date)),
      rangeLabel: dateFilter === 'custom' ? `${start.toLocaleDateString()} - ${end.toLocaleDateString()}` : 
                 dateFilter === 'this_month' ? 'This Month' : 
                 dateFilter === 'last_month' ? 'Last Month' : 'All Time'
    };
  }, [orders, purchases, expenses, dailyWork, dateFilter, customStart, customEnd]);

  // 2. FINANCIAL CALCULATIONS

  // Revenue: Only from DELIVERED orders
  const totalRevenue = filteredData.orders
    .filter(o => o.status === OrderStatus.DELIVERED)
    .reduce((sum, o) => sum + (o.grandTotal || (o.quantity * o.ratePerPiece)), 0);

  // Labour Cost: From Daily Work
  const labourCost = filteredData.dailyWork.reduce((sum, w) => sum + w.amount, 0);

  // Raw Material Cost: From Purchases
  const rawMaterialCost = filteredData.purchases.reduce((sum, p) => sum + (p.totalAmount || p.amount), 0);

  // Other Expenses: From Expenses
  const otherExpenses = filteredData.expenses.reduce((sum, e) => sum + e.amount, 0);

  // Total Expenses
  const totalExpenses = labourCost + rawMaterialCost + otherExpenses;

  // Net Profit
  const netProfit = totalRevenue - totalExpenses;

  // Outstanding Payments (All Time / Not filtered by date usually, but let's stick to current logic context or just global)
  // User asked for "Outstanding Payments" card. Usually this is a global metric (all pending money), not just for this month.
  // Let's make it GLOBAL since "Amount yet to receive" implies total debt.
  const outstandingPayments = orders.reduce((sum, o) => {
    // Logic: Grand Total - Amount Paid (or Advance if amountPaid is missing)
    const total = o.grandTotal || (o.quantity * o.ratePerPiece);
    const paid = o.amountPaid !== undefined ? o.amountPaid : (o.advance || 0);
    const balance = total - paid;
    // Only sum up positive balances (outstanding)
    return sum + (balance > 0 ? balance : 0);
  }, 0);


  // 3. CHART DATA PREPARATION
  
  // Line Chart: Revenue vs Expenses (Group by Day)
  const chartSeries = useMemo(() => {
    const dailyMap = new Map<string, { revenue: number, expense: number }>();

    // Helper to add to map
    const add = (date: string, type: 'revenue' | 'expense', amount: number) => {
       const d = new Date(date).toISOString().split('T')[0];
       const curr = dailyMap.get(d) || { revenue: 0, expense: 0 };
       if (type === 'revenue') curr.revenue += amount;
       else curr.expense += amount;
       dailyMap.set(d, curr);
    };

    filteredData.orders.filter(o => o.status === OrderStatus.DELIVERED).forEach(o => add(o.deliveryDate, 'revenue', o.grandTotal || 0));
    filteredData.dailyWork.forEach(w => add(w.date, 'expense', w.amount));
    filteredData.purchases.forEach(p => add(p.date, 'expense', p.totalAmount || p.amount));
    filteredData.expenses.forEach(e => add(e.date, 'expense', e.amount));

    // Sort by date
    const sortedDates = Array.from(dailyMap.keys()).sort();

    return {
       categories: sortedDates,
       series: [
         { name: 'Revenue', data: sortedDates.map(d => dailyMap.get(d)?.revenue || 0) },
         { name: 'Total Expense', data: sortedDates.map(d => dailyMap.get(d)?.expense || 0) }
       ]
    };
  }, [filteredData]);

  // Donut Chart: Expense Breakdown
  const expenseSeries = [labourCost, rawMaterialCost, otherExpenses];
  const expenseLabels = ['Labour', 'Raw Material', 'Other Expenses'];


  // 4. EXPORT FUNCTIONS
  const exportToCSV = (data: any[], filename: string) => {
    const headers = Object.keys(data[0] || {}).join(',');
    const rows = data.map(obj => Object.values(obj).map(v => `"${v}"`).join(',')).join('\n');
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${filename} exported successfully`);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      
      {/* HEADER & FILTER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Factory Reports</h1>
           <p className="text-slate-500 mt-1 font-medium">Financial summary & factory performance</p>
        </div>
        <div className="flex gap-2">
           <Select value={dateFilter} onValueChange={setDateFilter}>
             <SelectTrigger className="w-[180px] bg-white dark:bg-slate-800">
                <SelectValue placeholder="Period" />
             </SelectTrigger>
             <SelectContent>
                <SelectItem value="this_month">This Month</SelectItem>
                <SelectItem value="last_month">Last Month</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
                <SelectItem value="all_time">All Time</SelectItem>
             </SelectContent>
           </Select>
           {dateFilter === 'custom' && (
             <div className="flex gap-2">
                <Input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="w-auto" />
                <Input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="w-auto" />
             </div>
           )}
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-4 justify-between">
         <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Export Data</h3>
         <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="bg-white dark:bg-slate-800 h-8 text-xs" onClick={() => exportToCSV(filteredData.orders, 'Revenue_Orders')}>
               <FileText className="mr-2 h-3 w-3 text-emerald-600" /> Revenue
            </Button>
            <Button variant="outline" size="sm" className="bg-white dark:bg-slate-800 h-8 text-xs" onClick={() => exportToCSV(filteredData.purchases, 'Purchases_Material')}>
               <FileText className="mr-2 h-3 w-3 text-amber-600" /> Purchases
            </Button>
            <Button variant="outline" size="sm" className="bg-white dark:bg-slate-800 h-8 text-xs" onClick={() => exportToCSV(filteredData.expenses, 'Other_Expenses')}>
               <FileText className="mr-2 h-3 w-3 text-purple-600" /> Expenses
            </Button>
            <Button variant="outline" size="sm" className="bg-white dark:bg-slate-800 h-8 text-xs" onClick={() => exportToCSV(filteredData.dailyWork, 'Labour_Work')}>
               <FileText className="mr-2 h-3 w-3 text-blue-600" /> Labour
            </Button>
         </div>
      </div>

      {/* ROW 1: TOP SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
           <SummaryCard 
              title="Total Revenue" 
              amount={totalRevenue} 
              subtitle="From Delivered Orders" 
              icon={<IndianRupee size={18} />}
              colorClass="text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20"
           />
           <SummaryCard 
              title="Total Expenses" 
              amount={totalExpenses} 
              subtitle="Labour + Material + Others" 
              icon={<TrendingDown size={18} />}
              colorClass="text-red-600 bg-red-50 dark:bg-red-900/20"
           />
           <SummaryCard 
              title="Net Profit" 
              amount={netProfit} 
              subtitle="Revenue - All Expenses" 
              icon={<TrendingUp size={18} />}
              colorClass="text-white bg-slate-900 dark:bg-slate-700"
              isDark
           />
           <SummaryCard 
              title="Labour Cost" 
              amount={labourCost} 
              subtitle="Total Labour Paid" 
              icon={<Users size={18} />}
              colorClass="text-blue-600 bg-blue-50 dark:bg-blue-900/20"
           />
            <SummaryCard 
              title="Material Cost" 
              amount={rawMaterialCost} 
              subtitle="Factory Purchases" 
              icon={<Package size={18} />}
              colorClass="text-amber-600 bg-amber-50 dark:bg-amber-900/20"
           />
            <SummaryCard 
              title="Other Expenses" 
              amount={otherExpenses} 
              subtitle="Electricity, Repair, etc." 
              icon={<AlertCircle size={18} />}
              colorClass="text-purple-600 bg-purple-50 dark:bg-purple-900/20"
           />
      </div>

      {/* ROW 2: OUTSTANDING PAYMENTS (Full Width or Large Card) */}
      <div className="grid grid-cols-1">
         <Card className="bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/30">
            <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between">
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-amber-100 dark:bg-amber-800 rounded-full text-amber-700 dark:text-amber-200">
                     <AlertCircle size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100">Outstanding Payments</h3>
                    <p className="text-amber-700 dark:text-amber-400">Total amount yet to receive from clients (All Time)</p>
                  </div>
               </div>
               <div className="mt-4 md:mt-0">
                  <span className="text-4xl font-black text-amber-600 dark:text-amber-400 tracking-tight">
                    ₹ {outstandingPayments.toLocaleString()}
                  </span>
               </div>
            </CardContent>
         </Card>
      </div>

      {/* ROW 3 & 4: CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Financial Trend Line Chart (2/3 Width) */}
        <div className="hidden md:block lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
           <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Revenue vs Total Expenses</h3>
              <p className="text-sm text-slate-500">Financial trend for {filteredData.rangeLabel}</p>
           </div>
           <div className="h-[350px]">
             <ReactApexChart 
                type="area"
                height="100%"
                series={chartSeries.series}
                options={{
                   chart: { toolbar: { show: false }, background: 'transparent' },
                   stroke: { curve: 'smooth', width: 2 },
                   colors: ['#10b981', '#ef4444'], // Emerald for Revenue, Red for Expense
                   fill: { type: 'gradient', gradient: { opacityFrom: 0.2, opacityTo: 0 } },
                   dataLabels: { enabled: false },
                   xaxis: { categories: chartSeries.categories, labels: { show: false } }, // Hide extensive dates for clean look
                   yaxis: { labels: { formatter: (val) => `₹${val/1000}k` } },
                   grid: { borderColor: '#f1f5f9', strokeDashArray: 4 },
                   tooltip: { theme: 'light', x: { show: true } }
                }}
             />
           </div>
        </div>

        {/* Expense Breakdown Donut Chart (1/3 Width) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col">
           <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Expense Breakdown</h3>
              <p className="text-sm text-slate-500">Distribution of factory costs</p>
           </div>
           <div className="flex-1 flex items-center justify-center min-h-[300px]">
              <ReactApexChart 
                 type="donut"
                 width="100%"
                 series={expenseSeries}
                 options={{
                    labels: expenseLabels,
                    colors: ['#3b82f6', '#f59e0b', '#8b5cf6'], // Blue (Labour), Amber (Material), Purple (Other)
                    legend: { position: 'bottom', horizontalAlign: 'center' },
                    plotOptions: { pie: { donut: { size: '65%', labels: { show: true, total: { show: true, label: 'Total', formatter: () => `₹${totalExpenses.toLocaleString()}` } } } } },
                    dataLabels: { enabled: false }
                 }}
              />
           </div>
        </div>

      </div>

    </div>
  );
}

// Sub-component for simple Summary Cards
const SummaryCard = ({ title, amount, subtitle, icon, colorClass, isDark = false }: any) => (
  <div className={`p-5 rounded-2xl flex flex-col justify-between h-full shadow-sm border border-transparent transition-all hover:shadow-md ${isDark ? 'bg-slate-900 text-white' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}>
     <div className="flex justify-between items-start mb-4">
        <span className={`p-2 rounded-lg ${colorClass} bg-opacity-20`}>
           {icon}
        </span>
        {isDark && <span className="text-[10px] font-bold bg-emerald-500 text-white px-2 py-0.5 rounded-full">NET</span>}
     </div>
     <div>
        <h3 className={`text-sm font-bold uppercase tracking-wider mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{title}</h3>
        <p className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>
           ₹ {amount.toLocaleString()}
        </p>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>{subtitle}</p>
     </div>
  </div>
);
