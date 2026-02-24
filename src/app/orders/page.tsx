'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '@/components/providers/app-provider';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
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
import { Plus, Trash2, Printer, Eye, Search, Package, ChevronLeft, ChevronRight, Calendar, ListFilter } from 'lucide-react';
import { OrderStatus, Order } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { InvoiceModal } from '@/components/orders/invoice-modal';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function OrdersPage() {
  const { orders, designs, addOrder, updateOrderStatus, deleteOrder, updateOrder } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);
  
  // View Details Modal State
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editedStatus, setEditedStatus] = useState<OrderStatus>(OrderStatus.PENDING);
  const [editedAmountPaid, setEditedAmountPaid] = useState<number>(0);

  // Date Navigation State
  const [viewMode, setViewMode] = useState<'all' | 'daily'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (selectedOrder) {
        setEditedStatus(selectedOrder.status as OrderStatus);
        setEditedAmountPaid(selectedOrder.amountPaid || 0);
    }
  }, [selectedOrder]);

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

  const handleSaveChanges = async () => {
    // ... existing handleSaveChanges ...
      if (!selectedOrder) return;
      try {
          await updateOrder(selectedOrder.id, {
              status: editedStatus,
              amountPaid: editedAmountPaid
          });
          toast.success("Order updated successfully");
          setIsViewModalOpen(false);
      } catch (error) {
          toast.error("Failed to update order");
      }
  };
  const [searchTerm, setSearchTerm] = useState('');

  // ... existing form state ...
  // Form State
  const [formData, setFormData] = useState({
    clientName: '',
    phone: '',
    designId: '',
    quantity: 0,
    ratePerPiece: 0,
    deliveryDate: new Date().toISOString().split('T')[0],
    
    // Financials
    gstEnabled: false,
    gstPercent: 3,
    advance: 0,
    paymentMode: 'Cash',
    status: OrderStatus.PENDING as OrderStatus
  });

  // ... derived financials ...
  // Derived Financials for Form
  const subtotal = formData.quantity * formData.ratePerPiece;
  const gstAmount = formData.gstEnabled ? (subtotal * (formData.gstPercent / 100)) : 0;
  const grandTotal = subtotal + gstAmount;
  const balance = grandTotal - formData.advance;

  // ... nextInvoiceNum ...
  // Placeholder Invoice Number (Next logical number)
  const nextInvoiceNum = useMemo(() => {
    const year = new Date().getFullYear();
    const latestOrder = orders.find(o => o.invoiceNumber?.startsWith(`ORD-${year}-`));
    let nextNum = 1;
    if (latestOrder && latestOrder.invoiceNumber) {
      const parts = latestOrder.invoiceNumber.split('-');
      if (parts.length === 3) nextNum = parseInt(parts[2]) + 1;
    }
    return `ORD-${year}-${nextNum.toString().padStart(3, '0')}`;
  }, [orders]);

  const getDesignName = (id: string) => designs.find(d => d.id === id)?.name || 'Unknown';

  const resetForm = () => {
    // ... existing resetForm ...
    setFormData({ 
      clientName: '', 
      phone: '', 
      designId: '', 
      quantity: 0, 
      ratePerPiece: 0, 
      deliveryDate: new Date().toISOString().split('T')[0],
      gstEnabled: false,
      gstPercent: 3,
      advance: 0,
      paymentMode: 'Cash',
      status: OrderStatus.PENDING
    });
  };

  const handleSubmit = async () => {
    // ... existing handleSubmit ...
    if(!formData.clientName || !formData.designId) {
      toast.error("Client name and design are required");
      return;
    }
    
    await addOrder({
      clientName: formData.clientName,
      phone: formData.phone,
      designId: formData.designId,
      quantity: formData.quantity,
      ratePerPiece: formData.ratePerPiece,
      deliveryDate: formData.deliveryDate,
      advance: formData.advance,
      paymentMode: formData.paymentMode,
      gstPercent: formData.gstEnabled ? formData.gstPercent : 0,
      gstAmount: gstAmount,
      grandTotal: grandTotal,
      notes: '',
      amountPaid: formData.advance // Initial amount paid is the advance
    });

    setIsModalOpen(false);
    resetForm();
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (o.invoiceNumber && o.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (viewMode === 'daily') {
        const orderDate = o.createdAt ? o.createdAt.split('T')[0] : '';
        return matchesSearch && orderDate === selectedDate;
    }
    
    return matchesSearch;
  });

  const handleView = (order: Order) => {
    setSelectedOrder(order);
    setIsViewModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Orders</h1>
          <p className="text-slate-500 mt-1 font-medium">Track client orders and delivery status</p>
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
                    All Orders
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

            <div className="relative flex-1 w-full md:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input 
                    placeholder="Search..." 
                    className="pl-9 bg-white dark:bg-slate-900 rounded-xl w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20 whitespace-nowrap w-full md:w-auto">
                <Plus className="mr-2 h-5 w-5" />
                Create Order
                </Button>
            </DialogTrigger>
             <DialogContent className="sm:max-w-[600px] border-none shadow-2xl rounded-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex justify-between items-center pr-2">
                <DialogTitle className="text-2xl font-bold">Create New Order</DialogTitle>
                <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold tracking-wider">
                  {nextInvoiceNum}
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-6 py-4">
              
              {/* SECTION 1: Basic Details */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Client Name</label>
                    <Input 
                      placeholder="e.g. Diamond Emporium" 
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      className="rounded-xl h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Phone</label>
                    <Input 
                      placeholder="e.g. 9876543210" 
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="rounded-xl h-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Select Design</label>
                  <Select 
                    value={formData.designId}
                    onValueChange={(value) => setFormData({ ...formData, designId: value })}
                  >
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue placeholder="Select Design" />
                    </SelectTrigger>
                    <SelectContent>
                      {designs.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Quantity</label>
                    <Input 
                      type="number"
                      value={formData.quantity || ''}
                      onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                      className="rounded-xl h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Rate / Piece</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                      <Input 
                        type="number"
                        value={formData.ratePerPiece || ''}
                        onChange={(e) => setFormData({ ...formData, ratePerPiece: parseFloat(e.target.value) || 0 })}
                        className="rounded-xl h-11 pl-8 text-right font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Subtotal */}
                <div className="flex justify-end items-center gap-3 pt-2">
                  <span className="text-sm font-medium text-slate-500">Subtotal:</span>
                  <span className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    ₹ {subtotal.toLocaleString()}
                  </span>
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
                     <span className="font-bold text-slate-700 dark:text-slate-200">Apply GST</span>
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
                      <span>Taxable Amount</span>
                      <span>₹ {subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>GST ({formData.gstPercent}%)</span>
                      <span>₹ {gstAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900 dark:text-slate-100 pt-1">
                      <span>Grand Total</span>
                      <span>₹ {grandTotal.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 3: Payment Details */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Payment Details</h4>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Advance</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                      <Input 
                        type="number"
                        value={formData.advance || ''}
                        onChange={(e) => setFormData({ ...formData, advance: parseFloat(e.target.value) || 0 })}
                        className="rounded-xl h-11 pl-8 text-right font-medium"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Payment Mode</label>
                    <Select 
                      value={formData.paymentMode} 
                      onValueChange={(val) => setFormData({...formData, paymentMode: val})}
                    >
                      <SelectTrigger className="rounded-xl h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="Bank">Bank Transfer</SelectItem>
                        <SelectItem value="Credit Card">Credit Card</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              
              {/* SECTION 4 & 5: Status & Date */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Order Status</label>
                    <Select 
                      value={formData.status} 
                      onValueChange={(val) => setFormData({...formData, status: val as OrderStatus})}
                    >
                      <SelectTrigger className="rounded-xl h-11">
                         <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                         <SelectItem value={OrderStatus.PENDING}>Pending</SelectItem>
                         <SelectItem value={OrderStatus.DELIVERED}>Delivered</SelectItem>
                      </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Delivery Date</label>
                    <Input 
                      type="date"
                      value={formData.deliveryDate}
                      onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                      className="rounded-xl h-11"
                    />
                 </div>
              </div>

              {/* FINAL SUMMARY BLOCK */}
              <div className="bg-slate-900 -mx-6 -mb-6 p-6 text-white mt-4">
                 <div className="space-y-2 mb-6 text-slate-300 text-sm">
                   <div className="flex justify-between">
                     <span>Subtotal</span>
                     <span>₹ {subtotal.toLocaleString()}</span>
                   </div>
                   {formData.gstEnabled && (
                     <div className="flex justify-between">
                       <span>GST ({formData.gstPercent}%)</span>
                       <span>+ ₹ {gstAmount.toLocaleString()}</span>
                     </div>
                   )}
                   <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-slate-700">
                     <span>Grand Total</span>
                     <span>₹ {grandTotal.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center pt-1">
                     <span>Advance</span>
                     <span className="text-green-400">- ₹ {formData.advance.toLocaleString()}</span>
                   </div>
                 </div>
                 
                 <div className="flex justify-between items-baseline mb-6">
                    <span className="text-slate-400 font-bold uppercase text-sm tracking-wider">Balance Due</span>
                    <span className="text-3xl font-black text-primary-foreground">₹ {balance.toLocaleString()}</span>
                 </div>

                 <div className="grid grid-cols-2 gap-3">
                   <Button variant="outline" className="bg-transparent border-slate-700 text-white hover:bg-slate-800 hover:text-white h-12 rounded-xl" onClick={() => setIsModalOpen(false)}>
                     Cancel
                   </Button>
                   <Button className="h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold" onClick={handleSubmit}>
                     Create Order
                   </Button>
                 </div>
              </div>

            </div>
          </DialogContent>
          </Dialog>
        </div>
      </div>

       <InvoiceModal 
        isOpen={!!selectedInvoiceOrder}
        onClose={() => setSelectedInvoiceOrder(null)}
        order={selectedInvoiceOrder}
        design={designs.find(d => d.id === selectedInvoiceOrder?.designId)}
      />

       {/* View Details Modal */}
       <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[500px] border-none shadow-2xl rounded-3xl p-0 overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                <div>
                     <DialogTitle className="text-lg font-bold text-slate-900">Order Details</DialogTitle>
                     <p className="text-sm text-slate-500 font-mono mt-1">{selectedOrder?.invoiceNumber || 'No Invoice'}</p>
                </div>
                <Badge className={cn(
                    "capitalize",
                    selectedOrder?.status === OrderStatus.DELIVERED ? "bg-green-500" : "bg-amber-500"
                )}>
                    {selectedOrder?.status}
                </Badge>
            </div>
            
            {selectedOrder && (
                <div className="p-6 space-y-6">
                     <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl">
                       <div className="h-16 w-16 rounded-xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
                          {designs.find(d => d.id === selectedOrder.designId)?.image ? (
                            <img src={designs.find(d => d.id === selectedOrder.designId)?.image} alt="Design" className="h-full w-full object-cover" />
                          ) : (
                             <span className="text-xs text-slate-400">No Img</span>
                          )}
                       </div>
                       <div>
                         <p className="font-bold text-slate-900 dark:text-slate-100 text-lg">{getDesignName(selectedOrder.designId)}</p>
                         <p className="text-sm text-slate-500">
                           Qty: {selectedOrder.quantity} pcs
                         </p>
                       </div>
                     </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Client</p>
                            <p className="font-bold text-slate-900">{selectedOrder.clientName}</p>
                            <p className="text-sm text-slate-500">{selectedOrder.phone}</p>
                        </div>
                         <div className="text-right">
                             <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery</p>
                             <p className="font-medium text-slate-900">{new Date(selectedOrder.deliveryDate).toLocaleDateString()}</p>
                        </div>
                    </div>

                    {/* Financial & Status Edit Section */}
                    <div className="bg-slate-50 rounded-xl p-4 space-y-4">
                         
                         {/* Status Edit */}
                         <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                            <span className="text-sm font-medium text-slate-500">Order Status</span>
                            <Select 
                                value={editedStatus} 
                                onValueChange={(val) => setEditedStatus(val as OrderStatus)}
                            >
                                <SelectTrigger className="w-[140px] h-8 text-xs font-bold bg-white border-slate-200">
                                   <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={OrderStatus.PENDING}>Pending</SelectItem>
                                    <SelectItem value={OrderStatus.DELIVERED}>Delivered</SelectItem>
                                </SelectContent>
                            </Select>
                         </div>

                         {/* Financial Summary */}
                         <div className="space-y-2">
                             <div className="flex justify-between text-sm text-slate-500">
                                <span>Grand Total</span>
                                <span>₹{(selectedOrder.grandTotal || (selectedOrder.quantity * selectedOrder.ratePerPiece)).toLocaleString()}</span>
                             </div>
                             
                             {selectedOrder.gstAmount > 0 && (
                                <div className="flex justify-between text-sm text-slate-500">
                                    <span>Inc. GST ({selectedOrder.gstPercent}%)</span>
                                    <span>₹{selectedOrder.gstAmount.toLocaleString()}</span>
                                </div>
                             )}

                             {/* Editable Paid Amount */}
                             <div className="flex justify-between items-center text-sm text-emerald-600 bg-white p-2 rounded border border-emerald-100">
                                <span className="font-medium">Total Paid</span>
                                <div className="flex items-center gap-2">
                                   <span className="text-emerald-600 font-bold">₹</span>
                                   <Input 
                                      type="number" 
                                      className="h-7 w-24 text-right font-bold text-emerald-600 border-none bg-transparent focus-visible:ring-0 p-0"
                                      value={editedAmountPaid}
                                      onChange={(e) => setEditedAmountPaid(parseFloat(e.target.value) || 0)}
                                   />
                                </div>
                             </div>

                             <div className="flex justify-between pt-2 border-t border-slate-200">
                                <span className="font-bold text-slate-900">Outstanding Balance</span>
                                <span className="font-bold text-xl text-orange-600">
                                    ₹{((selectedOrder.grandTotal || 0) - editedAmountPaid).toLocaleString()}
                                </span>
                             </div>
                         </div>
                    </div>

                    <div className="flex justify-between gap-3">
                         <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSaveChanges}>
                             Save Changes
                         </Button>
                        <Button variant="outline" className="flex-1" onClick={() => setIsViewModalOpen(false)}>Close</Button>
                    </div>
                </div>
            )}
        </DialogContent>
      </Dialog>


      {orders.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
           <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-4 text-slate-400">
             <Package size={40} />
           </div>
           <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No active orders found.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
             <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                    <TableRow>
                        <TableHead className="w-[120px] font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pl-6">Date</TableHead>
                        <TableHead className="w-[180px] font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Order ID</TableHead>
                        <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Client</TableHead>
                        <TableHead className="font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Design</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Qty</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Amount</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider">Status</TableHead>
                        <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100 uppercase text-xs tracking-wider pr-6">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredOrders.map((order) => (
                         <TableRow key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                             <TableCell className="font-medium text-slate-600 dark:text-slate-400 pl-6">
                                {new Date(order.deliveryDate).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                                <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-300">
                                    {order.invoiceNumber || 'PENDING'}
                                </span>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{order.clientName}</span>
                                    <span className="text-xs text-slate-400">{order.phone}</span>
                                </div>
                            </TableCell>
                            <TableCell className="font-medium text-slate-700 dark:text-slate-300">
                                {getDesignName(order.designId)}
                            </TableCell>
                            <TableCell className="text-right text-slate-600 dark:text-slate-400">
                                {order.quantity} pcs
                            </TableCell>
                            <TableCell className="text-right font-bold text-slate-900 dark:text-slate-100">
                                ₹{(order.grandTotal || (order.quantity * order.ratePerPiece)).toLocaleString()}
                            </TableCell>
                             <TableCell className="text-right">
                                <Badge 
                                    className={cn(
                                        "capitalize shadow-none",
                                        order.status === OrderStatus.DELIVERED ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400" :
                                        "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400"
                                    )}
                                >
                                    {order.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                                <div className="flex justify-end gap-2">
                                     <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 text-slate-500 hover:text-primary dark:hover:text-primary"
                                        onClick={() => handleView(order)}
                                    >
                                        <Eye size={16} />
                                    </Button>

                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                        onClick={() => setSelectedInvoiceOrder(order)}
                                        title="Print Invoice"
                                    >
                                        <Printer size={16} />
                                    </Button>

                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                                        onClick={() => {
                                            if(window.confirm("Delete this order?")) {
                                                deleteOrder(order.id);
                                                toast.success("Order deleted");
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
    </div>
  );
}
