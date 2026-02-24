
export enum JobType {
  STONE_SETTING = 'Stone Setting',
  POLISHING = 'Polishing',
  CASTING = 'Casting',
  FILING = 'Filing',
  MOLD_MAKING = 'Mold Making'
}

export enum RateType {
  PER_PIECE = 'Per Piece',
  PER_1000 = 'Per 1000',
  PER_STONE = 'Per Stone'
}

export enum OrderStatus {
  PENDING = 'Pending',
  DELIVERED = 'Delivered'
}

// Client-side Interface (camelCase)
export interface Employee {
  id: string;
  name: string;
  phone: string;
  jobType: JobType;
  rateType: RateType;
  rate: number;
}

// Database Interface (snake_case)
export interface EmployeeDB {
  id: string;
  name: string;
  phone: string;
  job_type: string;
  rate_type: string;
  rate: number;
  created_at?: string;
}

export interface Design {
  id: string;
  name: string;
  image: string;
  date: string;
}

export interface DesignDB {
  id: string;
  name: string;
  image: string;
  date: string;
  created_at?: string;
}

export interface DailyWorkEntry {
  id: string;
  date: string;
  employeeId: string;
  designId?: string;
  pieces: number;
  stonesPerPiece?: number;
  amount: number;
  category?: string;
}

export interface DailyWorkEntryDB {
  id: string;
  date: string;
  employee_id: string;
  design_id?: string;
  pieces: number;
  stones_per_piece: number;
  amount: number;
  category?: string;
  created_at?: string;
}

export interface Order {
  id: string;
  clientName: string;
  phone: string;
  designId: string;
  quantity: number;
  ratePerPiece: number;
  deliveryDate: string;
  status: OrderStatus;
  // New Fields
  invoiceNumber?: string;
  advance: number;
  paymentMode?: string;
  gstPercent: number;
  gstAmount: number;
  grandTotal: number;
  notes?: string;
  amountPaid: number;
  createdAt?: string;
}

export interface OrderDB {
  id: string;
  client_name: string;
  phone: string;
  design_id: string;
  quantity: number;
  rate_per_piece: number;
  delivery_date: string;
  status: string;
  created_at?: string;
  // New Fields
  invoice_number?: string;
  advance?: number;
  payment_mode?: string;
  gst_percent?: number;
  gst_amount?: number;
  grand_total?: number;
  notes?: string;
  amount_paid?: number;
}

export interface Purchase {
  id: string;
  date: string;
  itemName: string;
  quantity: string;
  amount: number;
  vendor: string;
  // New Fields
  supplierInvoiceNumber?: string;
  paymentStatus: 'Paid' | 'Credit' | 'Partial';
  amountPaid: number;
  gstPercent: number;
  gstAmount: number;
  totalAmount: number;
  category: string;
}

export interface PurchaseDB {
  id: string;
  date: string;
  item_name: string;
  quantity: string;
  amount: number;
  vendor: string;
  created_at?: string;
  // New Fields
  supplier_invoice_number?: string;
  payment_status?: string;
  amount_paid?: number;
  gst_percent?: number;
  gst_amount?: number;
  total_amount?: number;
  category?: string;
}

export interface Expense {
  id: string;
  date: string;
  type: string;
  amount: number;
  notes: string;
}

export interface ExpenseDB {
  id: string;
  date: string;
  type: string;
  amount: number;
  notes: string;
  created_at?: string;
}

// Mappers
export const mapEmployeeFromDB = (e: EmployeeDB): Employee => ({
  id: e.id,
  name: e.name,
  phone: e.phone,
  jobType: e.job_type as JobType,
  rateType: e.rate_type as RateType,
  rate: e.rate
});

export const mapDesignFromDB = (d: DesignDB): Design => ({
  id: d.id,
  name: d.name,
  image: d.image,
  date: d.date
});

export const mapDailyWorkFromDB = (w: DailyWorkEntryDB): DailyWorkEntry => ({
  id: w.id,
  date: w.date,
  employeeId: w.employee_id,
  designId: w.design_id,
  pieces: w.pieces,
  stonesPerPiece: w.stones_per_piece,
  amount: w.amount,
  category: w.category
});

export const mapOrderFromDB = (o: OrderDB): Order => ({
  id: o.id,
  clientName: o.client_name,
  phone: o.phone,
  designId: o.design_id,
  quantity: o.quantity,
  ratePerPiece: o.rate_per_piece,
  deliveryDate: o.delivery_date,
  status: o.status as OrderStatus,
  invoiceNumber: o.invoice_number,
  advance: o.advance || 0,
  paymentMode: o.payment_mode,
  gstPercent: o.gst_percent || 0,
  gstAmount: o.gst_amount || 0,
  grandTotal: o.grand_total || (o.quantity * o.rate_per_piece),
  notes: o.notes,
  amountPaid: o.amount_paid || o.advance || 0,
  createdAt: o.created_at
});

export const mapPurchaseFromDB = (p: PurchaseDB): Purchase => ({
  id: p.id,
  date: p.date,
  itemName: p.item_name,
  quantity: p.quantity,
  amount: p.amount,
  vendor: p.vendor,
  supplierInvoiceNumber: p.supplier_invoice_number,
  paymentStatus: (p.payment_status as 'Paid' | 'Credit' | 'Partial') || 'Paid',
  amountPaid: p.amount_paid || 0,
  gstPercent: p.gst_percent || 0,
  gstAmount: p.gst_amount || 0,
  totalAmount: p.total_amount || p.amount,
  category: p.category || 'Misc'
});

export const mapExpenseFromDB = (e: ExpenseDB): Expense => ({
  id: e.id,
  date: e.date,
  type: e.type,
  amount: e.amount,
  notes: e.notes
});
