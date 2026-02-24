'use client';

import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Order, Design } from '@/types';
import { Printer, X } from 'lucide-react';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { useReactToPrint } from 'react-to-print';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  design?: Design;
}

const InvoiceDocument = React.forwardRef<HTMLDivElement, { order: Order; design?: Design }>(
  ({ order, design }, ref) => {
    // derived values
    const subtotal = order.quantity * order.ratePerPiece;
    const gstAmt = order.gstAmount || (order.gstPercent ? (subtotal * order.gstPercent / 100) : 0);
    const grandTot = order.grandTotal || (subtotal + gstAmt);
    const advance = order.advance || 0;
    const balance = grandTot - advance;

    return (
      <div ref={ref} className="bg-white text-slate-900 font-sans p-10 max-w-[210mm] mx-auto min-h-[297mm]">
         <style type="text/css" media="print">
            {`
              @page { size: auto; margin: 0mm; }
              body { -webkit-print-color-adjust: exact; }
            `}
         </style>

        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-900 pb-6 mb-8">
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mb-2">Invoice</h1>
                <p className="font-semibold text-slate-900">StoneLedger Manufacturing</p>
                <div className="text-sm text-slate-500 mt-1 space-y-0.5">
                    <p>123, Gold Smith Lane, Zaveri Bazaar</p>
                    <p>Mumbai, Maharashtra - 400002</p>
                    <p>GSTIN: <span className="font-bold text-slate-700">27ABCde1234F1Z5</span></p>
                </div>
            </div>
            <div className="text-right">
                <div className="mb-4">
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Invoice Date</span>
                    <span className="font-bold text-slate-900">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                <div className="bg-slate-100 px-4 py-2 rounded-lg inline-block print:bg-slate-100 print:text-slate-900">
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Invoice No.</span>
                    <span className="text-xl font-mono font-bold text-slate-900">{order.invoiceNumber || `INV-${order.id.slice(0, 8).toUpperCase()}`}</span>
                </div>
            </div>
        </div>

        {/* Customer Info */}
        <div className="flex justify-between mb-12">
            <div className="w-1/2 pr-8">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-1 w-full">Bill To</h3>
                <p className="text-xl font-bold text-slate-900 mb-1">{order.clientName}</p>
                <p className="text-slate-500 text-sm mb-1">{order.phone}</p>
                <p className="text-slate-500 text-sm">Mumbai, India</p>
            </div>
            <div className="w-1/2 pl-8 border-l border-slate-100">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-1 w-full">Order Info</h3>
                <div className="grid grid-cols-2 gap-y-2 text-sm">
                    <span className="text-slate-500">Order Date:</span>
                    <span className="font-medium text-right">{new Date(order.deliveryDate).toLocaleDateString()}</span>
                    <span className="text-slate-500">Payment Mode:</span>
                    <span className="font-medium text-right">{order.paymentMode || 'Cash'}</span>
                    <span className="text-slate-500">Status:</span>
                    <span className="font-medium text-right">{order.status}</span>
                </div>
            </div>
        </div>

        {/* Items Table */}
        <div className="mb-12">
            <table className="w-full">
                <thead>
                    <tr className="border-y-2 border-slate-900">
                        <th className="py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider w-[40%]">Item Description</th>
                        <th className="py-3 text-right text-xs font-bold text-slate-900 uppercase tracking-wider w-[15%]">Qty</th>
                        <th className="py-3 text-right text-xs font-bold text-slate-900 uppercase tracking-wider w-[20%]">Rate</th>
                        <th className="py-3 text-right text-xs font-bold text-slate-900 uppercase tracking-wider w-[25%]">Amount</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    <tr>
                        <td className="py-4 pr-4 align-top">
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-900 text-lg">{design?.name || 'Custom Jewelry Design'}</span>
                                <span className="text-xs text-slate-400 mt-1 font-mono">ID: {order.designId}</span>
                                {order.notes && (
                                    <span className="text-xs text-slate-500 mt-2 italic bg-slate-50 p-2 rounded max-w-xs">{order.notes}</span>
                                )}
                            </div>
                        </td>
                        <td className="py-4 text-right align-top font-medium text-slate-700">{order.quantity} pcs</td>
                        <td className="py-4 text-right align-top font-medium text-slate-700">₹{order.ratePerPiece.toLocaleString()}</td>
                        <td className="py-4 text-right align-top font-bold text-slate-900">₹{subtotal.toLocaleString()}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        {/* Footer / Totals */}
        <div className="flex justify-end">
            <div className="w-full md:w-5/12">
                <div className="bg-slate-50 rounded-xl p-6 space-y-3 print:bg-slate-50 print:border print:border-slate-200">
                    <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Subtotal</span>
                        <span>₹{subtotal.toLocaleString()}</span>
                    </div>
                    {gstAmt > 0 && (
                        <div className="flex justify-between text-slate-600">
                            <span className="font-medium">GST ({order.gstPercent}%)</span>
                            <span>+ ₹{gstAmt.toLocaleString()}</span>
                        </div>
                    )}
                    {advance > 0 && (
                        <div className="flex justify-between text-emerald-600">
                            <span className="font-medium">Less: Advance</span>
                            <span>- ₹{advance.toLocaleString()}</span>
                        </div>
                    )}
                    <div className="flex justify-between pt-4 mt-4 border-t border-slate-200">
                        <span className="text-lg font-black text-slate-900">Balance Due</span>
                        <span className="text-lg font-black text-slate-900">₹{balance.toLocaleString()}</span>
                    </div>
                    <div className="text-right pt-1">
                        <span className="text-xs text-slate-400">Total Invoice Value: ₹{grandTot.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    );
  }
);
InvoiceDocument.displayName = 'InvoiceDocument';


export const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, order, design }) => {
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: order ? `Invoice-${order.invoiceNumber || order.id}` : 'Invoice',
  });

  if (!order) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl w-full p-0 gap-0 bg-white text-slate-900 shadow-2xl border-none sm:max-h-[90vh] overflow-hidden flex flex-col">
            
            <VisuallyHidden>
                <DialogTitle>Invoice for Order {order.invoiceNumber || order.id}</DialogTitle>
            </VisuallyHidden>

            {/* Actions Bar (Screen Only) */}
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <span className="text-sm font-bold text-slate-500">Print Preview</span>
                <div className="flex gap-2">
                    <Button onClick={() => handlePrint()} className="bg-slate-900 text-white hover:bg-slate-800 shadow-md">
                        <Printer size={16} className="mr-2" />
                        Print Invoice
                    </Button>
                    <Button onClick={onClose} size="icon" variant="ghost" className="text-slate-400 hover:text-red-500">
                        <X size={20} />
                    </Button>
                </div>
            </div>

            {/* Preview Area */}
            <div className="flex-1 overflow-y-auto bg-slate-100 p-4 md:p-8 flex justify-center">
                <div className="shadow-xl">
                   <InvoiceDocument 
                     ref={componentRef} 
                     order={order} 
                     design={design} 
                   />
                </div>
            </div>

        </DialogContent>
    </Dialog>
  );
};
