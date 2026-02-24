'use client';

import React, { useState } from 'react';
import { useApp } from '@/components/providers/app-provider';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, Receipt, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

export default function ExpensesPage() {
  const { expenses, addExpense, deleteExpense } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: '',
    amount: 0,
    notes: ''
  });

  // Date Navigation State
  const [viewMode, setViewMode] = useState<'all' | 'daily'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const handlePrevDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - 1);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + 1);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const filteredExpenses = expenses.filter(ex => {
    if (viewMode === 'daily') {
        const expenseDate = ex.date ? ex.date.split('T')[0] : '';
        return expenseDate === selectedDate;
    }
    return true;
  });

  const handleSave = () => {
    if (!formData.type || !formData.amount) {
      toast.error("Expense type and amount are required");
      return;
    }
    addExpense(formData);
    setFormData({ date: new Date().toISOString().split('T')[0], type: '', amount: 0, notes: '' });
    setIsModalOpen(false);
    toast.success("Expense logged successfully");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Expenses</h1>
          <p className="text-slate-500 mt-1 font-medium">Track factory overheads and miscellaneous costs</p>
        </div>
        
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20">
              <Plus className="mr-2 h-5 w-5" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] border-none shadow-2xl rounded-3xl">
            {/* ... Dialog Content ... */}
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Log Factory Expense</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 px-1">Date</label>
                <Input 
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="rounded-xl h-12"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 px-1">Expense Type</label>
                <Input 
                  placeholder="e.g. Electricity / Rent / Maintenance" 
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="rounded-xl h-12"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 px-1">Amount (₹)</label>
                <Input 
                  type="number"
                  placeholder="0"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                  className="rounded-xl h-12"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 px-1">Notes / Description</label>
                <Input 
                  placeholder="Optional details..." 
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="rounded-xl h-12"
                />
              </div>
            </div>
            <DialogFooter className="gap-3">
              <Button variant="outline" className="flex-1 rounded-xl h-12" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button className="flex-1 rounded-xl h-12" onClick={handleSave}>Log Expense</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Date Filters */}
      <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto items-stretch md:items-center">
            {/* View Mode Toggle */}
            <div className="bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between w-full md:w-auto">
                <Button 
                    variant={viewMode === 'all' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className="rounded-lg text-xs font-bold flex-1 md:flex-none"
                    onClick={() => setViewMode('all')}
                >
                    All Expenses
                </Button>
                <Button 
                    variant={viewMode === 'daily' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className="rounded-lg text-xs font-bold flex-1 md:flex-none"
                    onClick={() => setViewMode('daily')}
                >
                    Daily Log
                </Button>
            </div>

            {/* Date Navigation (Visible only in Daily Mode) */}
            {viewMode === 'daily' && (
                <div className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 rounded-xl p-1 border border-slate-200 dark:border-slate-800 shadow-sm w-full md:w-auto">
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={handlePrevDay}>
                        <ChevronLeft size={16} />
                    </Button>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 text-center flex-1">
                        {new Date(selectedDate).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={handleNextDay}>
                        <ChevronRight size={16} />
                    </Button>
                </div>
            )}
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-4 text-slate-400">
             <Receipt size={40} />
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No expenses logged yet.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                  <TableRow>
                    <TableHead className="w-[150px] font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pl-6">Date</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Expense Type</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Amount</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Notes</TableHead>
                    <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filteredExpenses.map((ex) => (
                    <TableRow key={ex.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <TableCell className="font-medium text-slate-600 dark:text-slate-400 pl-6 py-4">
                        {ex.date}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{ex.type}</div>
                      </TableCell>
                      <TableCell className="font-bold text-red-500 py-4">₹{ex.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate py-4">{ex.notes}</TableCell>
                      <TableCell className="text-right pr-6 py-4">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => {
                              deleteExpense(ex.id);
                              toast.success("Expense removed");
                          }}
                          className="h-8 w-8 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
        </div>
      )}
    </div>
  );
}
