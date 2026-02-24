'use client';

import React, { useState, useMemo } from 'react';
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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit2, Search, Users as UsersIcon, ChevronDown, ChevronUp, Calendar, Hammer, ArrowLeft } from 'lucide-react';
import { JobType, RateType } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

export default function EmployeesPage() {
  const { employees, addEmployee, deleteEmployee, dailyWork, designs } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    jobType: JobType.CASTING,
    rateType: RateType.PER_PIECE,
    rate: 0
  });

  const filteredEmployees = employees.filter(e => e.name.toLowerCase().includes(search.toLowerCase()));

  const selectedEmployee = useMemo(
    () => employees.find(e => e.id === selectedEmployeeId),
    [employees, selectedEmployeeId]
  );

  const employeeDailyWork = useMemo(() => {
    if (!selectedEmployeeId) return [];
    return dailyWork
      .filter(w => w.employeeId === selectedEmployeeId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [dailyWork, selectedEmployeeId]);

  const workSummary = useMemo(() => {
    const totalEarnings = employeeDailyWork.reduce((sum, w) => sum + w.amount, 0);
    const totalPieces = employeeDailyWork.reduce((sum, w) => sum + w.pieces, 0);
    const totalDays = new Set(employeeDailyWork.map(w => w.date)).size;
    return { totalEarnings, totalPieces, totalDays };
  }, [employeeDailyWork]);

  const getDesignName = (id?: string) => designs.find(d => d.id === id)?.name || 'Unknown';

  const handleSave = () => {
    if (!formData.name || !formData.phone) {
      toast.error("Name and phone are required");
      return;
    }
    addEmployee(formData);
    setFormData({ name: '', phone: '', jobType: JobType.CASTING, rateType: RateType.PER_PIECE, rate: 0 });
    setIsModalOpen(false);
    toast.success("Employee added successfully");
  };

  // If an employee is selected, show their daily work detail view
  if (selectedEmployee) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <Button 
            variant="ghost" 
            className="w-fit rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 -ml-2"
            onClick={() => setSelectedEmployeeId(null)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Employees
          </Button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">{selectedEmployee.name}</h1>
              <p className="text-slate-500 mt-1 font-medium">{selectedEmployee.jobType} • {selectedEmployee.rateType} • ₹{selectedEmployee.rate}</p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3 md:gap-6">
          <Card className="border-none shadow-md p-4 md:p-6">
            <div className="text-center">
              <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">Total Earnings</p>
              <h3 className="text-lg md:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">₹{workSummary.totalEarnings.toLocaleString()}</h3>
            </div>
          </Card>
          <Card className="border-none shadow-md p-4 md:p-6">
            <div className="text-center">
              <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">Total Pieces</p>
              <h3 className="text-lg md:text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{workSummary.totalPieces.toLocaleString()}</h3>
            </div>
          </Card>
          <Card className="border-none shadow-md p-4 md:p-6">
            <div className="text-center">
              <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">Working Days</p>
              <h3 className="text-lg md:text-2xl font-black text-primary mt-1">{workSummary.totalDays}</h3>
            </div>
          </Card>
        </div>

        {/* Daily Work List */}
        <Card className="border-none shadow-md overflow-hidden rounded-3xl bg-white dark:bg-slate-800">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Daily Work History</h2>
            <Badge variant="secondary" className="ml-auto rounded-lg">{employeeDailyWork.length} entries</Badge>
          </div>
          <CardContent className="p-0">
            {employeeDailyWork.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-center opacity-50">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-3 text-slate-400">
                  <Hammer size={32} />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-bold">No work entries found for this employee.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {employeeDailyWork.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between px-4 md:px-6 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/5 dark:bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                        <Calendar className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-slate-100 text-sm md:text-base truncate">{getDesignName(entry.designId)}</p>
                        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                          {new Date(entry.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {entry.stonesPerPiece ? ` • ${entry.stonesPerPiece} stones/pc` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <p className="font-bold text-primary text-sm md:text-base">₹{entry.amount.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">{entry.pieces} pcs</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Employees</h1>
          <p className="text-slate-500 mt-1 font-medium">Manage your factory workforce and payroll rates</p>
        </div>
        
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20">
              <Plus className="mr-2 h-5 w-5" />
              Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] border-none shadow-2xl rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Add New Employee</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 px-1">Full Name</label>
                <Input 
                  placeholder="e.g. Rajesh Kumar" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="rounded-xl h-12"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 px-1">Phone Number</label>
                <Input 
                  placeholder="e.g. 9876543210" 
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="rounded-xl h-12"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-500 px-1">Job Type</label>
                  <Select 
                    value={formData.jobType}
                    onValueChange={(value) => setFormData({ ...formData, jobType: value as JobType })}
                  >
                    <SelectTrigger className="rounded-xl h-12">
                      <SelectValue placeholder="Select Job Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(JobType).map(v => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-500 px-1">Rate Type</label>
                  <Select 
                    value={formData.rateType}
                    onValueChange={(value) => setFormData({ ...formData, rateType: value as RateType })}
                  >
                    <SelectTrigger className="rounded-xl h-12">
                      <SelectValue placeholder="Select Rate Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(RateType).map(v => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 px-1">Rate (₹)</label>
                <Input 
                  type="number"
                  value={formData.rate}
                  onChange={(e) => setFormData({ ...formData, rate: parseFloat(e.target.value) || 0 })}
                  className="rounded-xl h-12"
                />
              </div>
            </div>
            <DialogFooter className="gap-3">
              <Button variant="outline" className="flex-1 rounded-xl h-12" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button className="flex-1 rounded-xl h-12" onClick={handleSave}>Save Employee</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-md">
        <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input 
          type="text" 
          placeholder="Search by name..." 
          className="pl-12 h-12 rounded-xl border-slate-200 focus:ring-primary/20 bg-white"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {employees.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-4 text-slate-400">
             <UsersIcon size={40} />
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No employees added yet.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                  <TableRow>
                    <TableHead className="w-[200px] font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pl-6">Name</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Phone</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Job Type</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Rate Type</TableHead>
                    <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Rate</TableHead>
                    <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filteredEmployees.map((emp) => (
                    <TableRow 
                      key={emp.id} 
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedEmployeeId(emp.id)}
                    >
                      <TableCell className="pl-6 py-4">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{emp.name}</div>
                      </TableCell>
                      <TableCell className="py-4 text-sm text-slate-500 dark:text-slate-400">{emp.phone}</TableCell>
                      <TableCell className="py-4">
                        <Badge variant="secondary" className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-none rounded-lg px-3 py-1 font-medium">
                          {emp.jobType}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-sm font-medium text-slate-600 dark:text-slate-300 capitalize">{emp.rateType.replace('_', ' ')}</TableCell>
                      <TableCell className="py-4 font-bold text-primary">₹{emp.rate}</TableCell>
                      <TableCell className="text-right pr-6 py-4">
                        <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full">
                            <Edit2 size={16} />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => {
                              deleteEmployee(emp.id);
                              toast.success("Employee removed");
                            }}
                            className="h-8 w-8 p-0 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-full"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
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

