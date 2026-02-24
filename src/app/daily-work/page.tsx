'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/components/providers/app-provider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Save, Trash2, Calendar, Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { RateType, JobType } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function DailyWorkPage() {
  const { employees, designs, dailyWork, addDailyWork, deleteDailyWork } = useApp();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    employeeId: '',
    category: '',
    pieces: 0,
    stonesPerPiece: 0
  });

  const selectedEmployee = useMemo(() => 
    employees.find(e => e.id === formData.employeeId), 
    [employees, formData.employeeId]
  );

  const showStonesField = selectedEmployee?.jobType === JobType.STONE_SETTING;

  const calculatedAmount = useMemo(() => {
    if (!selectedEmployee) return 0;
    if (selectedEmployee.jobType === JobType.STONE_SETTING) {
      return formData.pieces * formData.stonesPerPiece * selectedEmployee.rate;
    }
    if (selectedEmployee.rateType === RateType.PER_1000) {
      return (formData.pieces / 1000) * selectedEmployee.rate;
    }
    return formData.pieces * selectedEmployee.rate;
  }, [selectedEmployee, formData.pieces, formData.stonesPerPiece]);

  const handleSave = () => {
    if (!formData.employeeId || !formData.category || formData.pieces <= 0) {
      toast.error('Please fill all required fields (Employee, Category, Pieces)');
      return;
    }
    addDailyWork({
      ...formData,
      amount: calculatedAmount
    });
    setFormData(prev => ({
      ...prev,
      category: '',
      pieces: 0,
      stonesPerPiece: 0
    }));
    toast.success("Production registry saved");
  };

  const handlePrevDay = () => {
    const date = new Date(formData.date);
    date.setDate(date.getDate() - 1);
    setFormData(prev => ({ ...prev, date: date.toISOString().split('T')[0] }));
  };

  const handleNextDay = () => {
    const date = new Date(formData.date);
    date.setDate(date.getDate() + 1);
    setFormData(prev => ({ ...prev, date: date.toISOString().split('T')[0] }));
  };

  const todayEntries = dailyWork.filter(w => w.date === formData.date);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Production Logs</h1>
          <p className="text-slate-500 mt-1 font-medium">Daily labor and output tracking</p>
        </div>
        <div className="bg-white dark:bg-slate-800 px-6 py-2.5 rounded-full border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-3">
          <Calendar size={18} className="text-primary" />
          <span className="font-bold text-sm dark:text-slate-300">{new Date(formData.date).toLocaleDateString('en-IN', { dateStyle: 'long' })}</span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 p-4">
          <div className="flex flex-col xl:flex-row xl:items-end gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:flex-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Log Date</label>
                <Input 
                  type="date" 
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="rounded-xl h-10 bg-slate-50 dark:bg-slate-800/50"
                />
              </div>
              
              <div className="space-y-1.5 min-w-[200px]">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Worker</label>
                <Select 
                  value={formData.employeeId}
                  onValueChange={(value) => setFormData({ ...formData, employeeId: value })}
                >
                  <SelectTrigger className="rounded-xl h-10 bg-slate-50 dark:bg-slate-800/50">
                    <SelectValue placeholder="Choose worker..." />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map(e => <SelectItem key={e.id} value={e.id}>{e.name} ({e.jobType})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 min-w-[200px]">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Category</label>
                <Input 
                  placeholder="Enter category..."
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="rounded-xl h-10 bg-slate-50 dark:bg-slate-800/50"
                />
              </div>

              <div className="flex gap-4">
                <div className="space-y-1.5 flex-1 p-0">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Qty</label>
                  <Input 
                    type="number"
                    placeholder="0"
                    value={formData.pieces || ''}
                    onChange={(e) => setFormData({ ...formData, pieces: parseInt(e.target.value) || 0 })}
                    className="rounded-xl h-10 bg-slate-50 dark:bg-slate-800/50"
                  />
                </div>
                
                {showStonesField && (
                  <div className="space-y-1.5 flex-1 animate-in fade-in slide-in-from-left-2 duration-300">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Stones</label>
                    <Input 
                      type="number"
                      placeholder="Count"
                      value={formData.stonesPerPiece || ''}
                      onChange={(e) => setFormData({ ...formData, stonesPerPiece: parseInt(e.target.value) || 0 })}
                      className="rounded-xl h-10 bg-slate-50 dark:bg-slate-800/50"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between xl:justify-end gap-4 border-t xl:border-t-0 border-slate-100 dark:border-slate-800 pt-4 xl:pt-0 mt-2 xl:mt-0">
               <div className="flex flex-col items-end px-2">
                 <span className="text-[10px] uppercase font-bold text-slate-400">Payout</span>
                 <span className="text-xl font-black text-primary">₹{calculatedAmount.toLocaleString()}</span>
               </div>
               <Button size="lg" className="h-10 px-6 rounded-xl shadow-lg shadow-indigo-500/20 font-bold bg-indigo-600 hover:bg-indigo-700 text-white" onClick={handleSave}>
                 <Save className="mr-2 h-4 w-4" />
                 Save
               </Button>
            </div>
          </div>
      </div>

      <div className="pt-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
             <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Daily Logs</h2>
             <div className="flex items-center gap-2 bg-white dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-700 shadow-sm">
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handlePrevDay}>
                  <ChevronLeft size={14} />
                </Button>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 min-w-[90px] text-center">
                  {new Date(formData.date).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleNextDay}>
                  <ChevronRight size={14} />
                </Button>
             </div>
          </div>
          <Badge variant="secondary" className="rounded-full px-4">{todayEntries.length} Entries</Badge>
        </div>

        {todayEntries.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-4 text-slate-400">
               <Zap size={32} />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-bold">No work recorded for this date.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                  <TableRow>
                    <TableHead className="w-[200px] font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pl-6">Worker</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Category</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Qty</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Stones</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Amount</TableHead>
                    <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {todayEntries.map((w) => (
                    <TableRow key={w.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                      <TableCell className="pl-6 py-4">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{employees.find(e => e.id === w.employeeId)?.name}</div>
                        <div className="text-xs text-slate-500 font-medium">{employees.find(e => e.id === w.employeeId)?.jobType}</div>
                      </TableCell>
                      <TableCell className="py-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                          {w.category || (w.designId ? designs.find(d => d.id === w.designId)?.name : '-')}
                      </TableCell>
                      <TableCell className="py-4 text-sm font-bold text-slate-900 dark:text-slate-100">{w.pieces}</TableCell>
                      <TableCell className="py-4 text-sm">
                        {w.stonesPerPiece ? <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-none font-medium">{w.stonesPerPiece} stones/pc</Badge> : <span className="text-slate-300">-</span>}
                      </TableCell>
                      <TableCell className="py-4 font-bold text-primary">₹{w.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-right pr-6 py-4">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => {
                              deleteDailyWork(w.id);
                              toast.success("Entry removed");
                          }} 
                          className="h-8 w-8 p-0 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-full"
                          title="Remove Entry"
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
    </div>
  );
}
