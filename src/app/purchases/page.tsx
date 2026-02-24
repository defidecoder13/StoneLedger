'use client';

import React, { useState } from 'react';
import { useApp } from '@/components/providers/app-provider';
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
import { Plus, Trash2, ShoppingBag, Eye, Calendar, CreditCard, Search, ChevronLeft, ChevronRight, ListFilter } from 'lucide-react';
import { Purchase } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function PurchasesPage() {
  const { purchases, addPurchase, deletePurchase } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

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
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    itemName: '',
    quantity: '',
    vendor: '',
    supplierInvoiceNumber: '',
    category: 'Raw Material',
    amount: 0, // This is the base amount/subtotal
    
    // Financials
    gstEnabled: false,
    gstPercent: 3,
    paymentStatus: 'Paid' as 'Paid' | 'Credit' | 'Partial',
    amountPaid: 0
  });

  // ... derived financials ...
  // Derived Financials for Form
  const subtotal = formData.amount;
  const gstAmount = formData.gstEnabled ? (subtotal * (formData.gstPercent / 100)) : 0;
  const totalAmount = subtotal + gstAmount;

  const resetForm = () => {
    // ... existing resetForm ...
    setFormData({ 
      date: new Date().toISOString().split('T')[0], 
      itemName: '', 
      quantity: '', 
      vendor: '', 
      supplierInvoiceNumber: '',
      category: 'Raw Material',
      amount: 0, 
      gstEnabled: false,
      gstPercent: 3,
      paymentStatus: 'Paid',
      amountPaid: 0
    });
  };

  const handleSubmit = async () => {
    // ... existing handleSubmit ...
    if (!formData.itemName || !formData.amount) {
      toast.error("Item name and amount are required");
      return;
    }

    await addPurchase({
      date: formData.date,
      itemName: formData.itemName,
      quantity: formData.quantity,
      vendor: formData.vendor,
      amount: formData.amount,
      
      supplierInvoiceNumber: formData.supplierInvoiceNumber,
      category: formData.category,
      paymentStatus: formData.paymentStatus,
      amountPaid: formData.paymentStatus === 'Paid' ? totalAmount : formData.amountPaid,
      gstPercent: formData.gstEnabled ? formData.gstPercent : 0,
      gstAmount: gstAmount,
      totalAmount: totalAmount
    });

    setIsModalOpen(false);
    resetForm();
    toast.success("Purchase logged successfully");
  };

  const handleView = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setIsViewModalOpen(true);
  };

  const filteredPurchases = purchases.filter(p => {
    const matchesSearch = p.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.supplierInvoiceNumber && p.supplierInvoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    if (viewMode === 'daily') {
        const purchaseDate = p.date ? p.date.split('T')[0] : '';
        return matchesSearch && purchaseDate === selectedDate;
    }

    return matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Purchases</h1>
          <p className="text-slate-500 mt-1 font-medium">Log material purchases and expenses</p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto items-stretch md:items-center">
            
            {/* View Mode Toggle */}
            <div className="bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between w-full md:w-auto">
                <Button 
                    variant={viewMode === 'all' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className="rounded-lg text-xs font-bold flex-1 md:flex-none"
                    onClick={() => setViewMode('all')}
                >
                    All Purchases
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

            <div className="relative flex-1 w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input 
                    placeholder="Search purchases..." 
                    className="pl-9 bg-white dark:bg-slate-900 rounded-xl w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20 whitespace-nowrap w-full md:w-auto">
                <Plus className="mr-2 h-5 w-5" />
                Log Purchase
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] border-none shadow-2xl rounded-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <DialogTitle className="text-2xl font-bold">Log New Purchase</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 py-4">
                
                {/* SECTION 1: Basic Details */}
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Date</label>
                        <Input 
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="rounded-xl h-11"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Category</label>
                        <Select 
                        value={formData.category} 
                        onValueChange={(val) => setFormData({...formData, category: val})}
                        >
                        <SelectTrigger className="rounded-xl h-11">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Raw Material">Raw Material</SelectItem>
                            <SelectItem value="Tools">Tools</SelectItem>
                            <SelectItem value="Machinery">Machinery</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                        </Select>
                    </div>
                    </div>

                    <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Item Name</label>
                    <Input 
                        placeholder="e.g. Gold 24k" 
                        value={formData.itemName}
                        onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                        className="rounded-xl h-11"
                    />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Vendor</label>
                        <Input 
                        placeholder="e.g. ABC Bullion" 
                        value={formData.vendor}
                        onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                        className="rounded-xl h-11"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Supplier Invoice #</label>
                        <Input 
                        placeholder="e.g. INV-990" 
                        value={formData.supplierInvoiceNumber}
                        onChange={(e) => setFormData({ ...formData, supplierInvoiceNumber: e.target.value })}
                        className="rounded-xl h-11"
                        />
                    </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Quantity/Weight</label>
                        <Input 
                        placeholder="e.g. 10g"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        className="rounded-xl h-11"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Base Amount</label>
                        <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                        <Input 
                            type="number"
                            value={formData.amount || ''}
                            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                            className="rounded-xl h-11 pl-8 text-right font-medium"
                        />
                        </div>
                    </div>
                    </div>
                </div>

                {/* SECTION 2: GST */}
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={formData.gstEnabled}
                            onChange={(e) => setFormData({...formData, gstEnabled: e.target.checked})}
                            className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary"
                        />
                        <span className="font-bold text-slate-700 dark:text-slate-200">Processing GST</span>
                    </label>
                    {formData.gstEnabled && (
                        <Select 
                        value={formData.gstPercent.toString()}
                        onValueChange={(val) => setFormData({...formData, gstPercent: parseFloat(val)})}
                        >
                        <SelectTrigger className="w-24 h-9 rounded-lg bg-white dark:bg-slate-800">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="3">3%</SelectItem>
                            <SelectItem value="5">5%</SelectItem>
                            <SelectItem value="12">12%</SelectItem>
                            <SelectItem value="18">18%</SelectItem>
                        </SelectContent>
                        </Select>
                    )}
                    </div>

                    {formData.gstEnabled && (
                    <div className="space-y-2 text-sm border-t border-slate-200 dark:border-slate-700 pt-3">
                        <div className="flex justify-between text-slate-500">
                        <span>Base Amount</span>
                        <span>₹ {subtotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                        <span>GST ({formData.gstPercent}%)</span>
                        <span>₹ {gstAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between font-bold text-slate-900 dark:text-slate-100 pt-1">
                        <span>Total Invoice Value</span>
                        <span>₹ {totalAmount.toLocaleString()}</span>
                        </div>
                    </div>
                    )}
                </div>

                {/* SECTION 3: Payment Status */}
                <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Payment Status</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Status</label>
                        <Select 
                            value={formData.paymentStatus} 
                            onValueChange={(val) => setFormData({...formData, paymentStatus: val as 'Paid' | 'Credit' | 'Partial'})}
                        >
                            <SelectTrigger className="rounded-xl h-11">
                            <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                            <SelectItem value="Paid">Fully Paid</SelectItem>
                            <SelectItem value="Partial">Partially Paid</SelectItem>
                            <SelectItem value="Credit">Unpaid / Credit</SelectItem>
                            </SelectContent>
                        </Select>
                        </div>
                        {formData.paymentStatus === 'Partial' && (
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Amount Paid</label>
                            <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                            <Input 
                                type="number"
                                value={formData.amountPaid || ''}
                                onChange={(e) => setFormData({ ...formData, amountPaid: parseFloat(e.target.value) || 0 })}
                                className="rounded-xl h-11 pl-8 text-right font-medium"
                            />
                            </div>
                        </div>
                        )}
                    </div>
                </div>
                
                <div className="pt-2">
                    <Button 
                        className="w-full h-14 text-lg font-bold rounded-2xl shadow-xl shadow-primary/20" 
                        onClick={handleSubmit}
                    >
                        Log Purchase • ₹{totalAmount.toLocaleString()}
                    </Button>
                    <Button variant="ghost" className="w-full mt-2 text-slate-500" onClick={() => setIsModalOpen(false)}>
                    Cancel
                    </Button>
                </div>

                </div>
            </DialogContent>
            </Dialog>
        </div>
      </div>

      {purchases.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
           <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-4 text-slate-400">
             <ShoppingBag size={40} />
           </div>
           <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No purchases logged yet.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
            <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                    <TableRow>
                        <TableHead className="w-[150px] font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pl-6">Date</TableHead>
                        <TableHead className="w-[250px] font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Item Details</TableHead>
                        <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Vendor</TableHead>
                        <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Category</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Amount</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Status</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pr-6">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredPurchases.map((purchase) => (
                        <TableRow key={purchase.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <TableCell className="font-medium text-slate-600 dark:text-slate-400 pl-6">
                                {new Date(purchase.date).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{purchase.itemName}</span>
                                    {purchase.supplierInvoiceNumber && (
                                        <span className="text-xs text-slate-400 font-mono">Inv: {purchase.supplierInvoiceNumber}</span>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-400">
                                {purchase.vendor || '-'}
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" className="rounded-lg border-slate-200 font-normal text-slate-500">
                                    {purchase.category || 'Raw Material'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right font-bold text-slate-900 dark:text-slate-100">
                                ₹{(purchase.totalAmount || purchase.amount).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right">
                                <Badge 
                                    className={cn(
                                        "capitalize shadow-none",
                                        purchase.paymentStatus === 'Paid' ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400" :
                                        purchase.paymentStatus === 'Credit' ? "bg-red-100 text-red-700 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400" :
                                        "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400"
                                    )}
                                >
                                    {purchase.paymentStatus || 'Paid'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                                <div className="flex justify-end gap-2">
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 text-slate-500 hover:text-primary dark:hover:text-primary"
                                        onClick={() => handleView(purchase)}
                                    >
                                        <Eye size={16} />
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                                        onClick={() => {
                                            if(window.confirm("Delete this purchase?")) {
                                                deletePurchase(purchase.id);
                                                toast.success("Purchase deleted");
                                            }
                                        }}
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
      )}

      {/* View Details Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[500px] border-none shadow-2xl rounded-3xl p-0 overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                <div>
                     <DialogTitle className="text-lg font-bold text-slate-900">Purchase Details</DialogTitle>
                     <p className="text-sm text-slate-500 font-mono mt-1">{selectedPurchase?.supplierInvoiceNumber || 'No Invoice'}</p>
                </div>
                <Badge className={cn(
                    "capitalize",
                    selectedPurchase?.paymentStatus === 'Paid' ? "bg-emerald-500" :
                    selectedPurchase?.paymentStatus === 'Credit' ? "bg-red-500" : "bg-amber-500"
                )}>
                    {selectedPurchase?.paymentStatus}
                </Badge>
            </div>
            
            {selectedPurchase && (
                <div className="p-6 space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Item</p>
                            <h3 className="text-2xl font-black text-slate-900">{selectedPurchase.itemName}</h3>
                            <div className="flex gap-2 mt-2">
                                <Badge variant="secondary" className="rounded-md text-slate-500 bg-slate-100">{selectedPurchase.category}</Badge>
                                <Badge variant="secondary" className="rounded-md text-slate-500 bg-slate-100">{selectedPurchase.quantity}</Badge>
                            </div>
                        </div>
                        <div className="text-right">
                             <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Date</p>
                             <p className="font-medium text-slate-900">{new Date(selectedPurchase.date).toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                         <div className="flex justify-between text-sm">
                            <span className="text-slate-500">Vendor</span>
                            <span className="font-bold text-slate-900">{selectedPurchase.vendor}</span>
                         </div>
                         <div className="flex justify-between text-sm text-slate-500">
                            <span>Base Amount</span>
                            <span>₹{selectedPurchase.amount.toLocaleString()}</span>
                         </div>
                         {selectedPurchase.gstAmount > 0 && (
                            <div className="flex justify-between text-sm text-slate-500">
                                <span>GST ({selectedPurchase.gstPercent}%)</span>
                                <span>+ ₹{selectedPurchase.gstAmount.toLocaleString()}</span>
                            </div>
                         )}
                         <div className="flex justify-between pt-3 border-t border-slate-200">
                            <span className="font-bold text-slate-900">Total Amount</span>
                            <span className="font-bold text-xl text-emerald-600">₹{(selectedPurchase.totalAmount || selectedPurchase.amount).toLocaleString()}</span>
                         </div>
                    </div>

                    <div className="flex justify-end">
                        <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button>
                    </div>
                </div>
            )}
        </DialogContent>
      </Dialog>

    </div>
  );
}
