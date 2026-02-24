'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  Employee, Design, DailyWorkEntry, Order, Purchase, Expense, 
  JobType, RateType, OrderStatus,
  mapEmployeeFromDB, mapDesignFromDB, mapDailyWorkFromDB, mapOrderFromDB, mapPurchaseFromDB, mapExpenseFromDB
} from '@/types';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  employees: Employee[];
  designs: Design[];
  dailyWork: DailyWorkEntry[];
  orders: Order[];
  purchases: Purchase[];
  expenses: Expense[];
  isLoading: boolean;
  addEmployee: (employee: Omit<Employee, 'id'>) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  addDesign: (design: Omit<Design, 'id' | 'date'>) => Promise<void>;
  deleteDesign: (id: string) => Promise<void>;
  addDailyWork: (entry: Omit<DailyWorkEntry, 'id'>) => Promise<void>;
  deleteDailyWork: (id: string) => Promise<void>;
  addOrder: (order: Omit<Order, 'id' | 'status' | 'invoiceNumber'>) => Promise<void>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  updateOrder: (id: string, updates: Partial<Order>) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  addPurchase: (purchase: Omit<Purchase, 'id'>) => Promise<void>;
  deletePurchase: (id: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [dailyWork, setDailyWork] = useState<DailyWorkEntry[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('stoneledger_theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === 'dark') document.documentElement.classList.add('dark');
    }
  }, []);

  // Sync Theme
  useEffect(() => {
    localStorage.setItem('stoneledger_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  // Fetch Data from Supabase
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [
        { data: employeesData },
        { data: designsData },
        { data: dailyWorkData },
        { data: ordersData },
        { data: purchasesData },
        { data: expensesData }
      ] = await Promise.all([
        supabase.from('employees').select('*').order('created_at', { ascending: false }),
        supabase.from('designs').select('*').order('created_at', { ascending: false }),
        supabase.from('daily_work').select('*').order('created_at', { ascending: false }),
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('purchases').select('*').order('created_at', { ascending: false }),
        supabase.from('expenses').select('*').order('created_at', { ascending: false })
      ]);

      if (employeesData) setEmployees(employeesData.map(mapEmployeeFromDB));
      if (designsData) setDesigns(designsData.map(mapDesignFromDB));
      if (dailyWorkData) setDailyWork(dailyWorkData.map(mapDailyWorkFromDB));
      if (ordersData) setOrders(ordersData.map(mapOrderFromDB));
      if (purchasesData) setPurchases(purchasesData.map(mapPurchaseFromDB));
      if (expensesData) setExpenses(expensesData.map(mapExpenseFromDB));

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ------------------------------------------------------------------
  // Employees
  // ------------------------------------------------------------------
  const addEmployee = async (emp: Omit<Employee, 'id'>) => {
    try {
      const { data, error } = await supabase.from('employees').insert([{
        name: emp.name,
        phone: emp.phone,
        job_type: emp.jobType,
        rate_type: emp.rateType,
        rate: emp.rate
      }]).select().single();

      if (error) throw error;
      setEmployees(prev => [mapEmployeeFromDB(data), ...prev]);
      toast.success('Employee added successfully');
    } catch (error) {
      console.error('Error adding employee:', error);
      toast.error('Failed to add employee');
    }
  };

  const deleteEmployee = async (id: string) => {
    try {
      const { error } = await supabase.from('employees').delete().eq('id', id);
      if (error) throw error;
      setEmployees(prev => prev.filter(e => e.id !== id));
      toast.success('Employee deleted');
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast.error('Failed to delete employee');
    }
  };

  // ------------------------------------------------------------------
  // Designs
  // ------------------------------------------------------------------
  const addDesign = async (dsgn: Omit<Design, 'id' | 'date'>) => {
    try {
      const { data, error } = await supabase.from('designs').insert([{
        name: dsgn.name,
        image: dsgn.image,
        date: new Date().toISOString().split('T')[0]
      }]).select().single();

      if (error) throw error;
      setDesigns(prev => [mapDesignFromDB(data), ...prev]);
      toast.success('Design added');
    } catch (error) {
      console.error('Error adding design:', error);
      toast.error('Failed to add design');
    }
  };

  const deleteDesign = async (id: string) => {
    try {
      const { error } = await supabase.from('designs').delete().eq('id', id);
      if (error) throw error;
      setDesigns(prev => prev.filter(d => d.id !== id));
      toast.success('Design deleted');
    } catch (error) {
      console.error('Error deleting design:', error);
      toast.error('Failed to delete design');
    }
  };

  // ------------------------------------------------------------------
  // Daily Work
  // ------------------------------------------------------------------
  const addDailyWork = async (entry: Omit<DailyWorkEntry, 'id'>) => {
    try {
      const { data, error } = await supabase.from('daily_work').insert([{
        date: entry.date,
        employee_id: entry.employeeId,
        design_id: entry.designId || null,
        pieces: entry.pieces,
        stones_per_piece: entry.stonesPerPiece || 0,
        amount: entry.amount,
        category: entry.category
      }]).select().single();

      if (error) throw error;
      setDailyWork(prev => [mapDailyWorkFromDB(data), ...prev]);
      toast.success('Work entry logged');
    } catch (error) {
      console.error('Error logging work:', error);
      toast.error('Failed to log work entry');
    }
  };

  const deleteDailyWork = async (id: string) => {
    try {
      const { error } = await supabase.from('daily_work').delete().eq('id', id);
      if (error) throw error;
      setDailyWork(prev => prev.filter(w => w.id !== id));
      toast.success('Entry deleted');
    } catch (error) {
      console.error('Error deleting work entry:', error);
      toast.error('Failed to delete entry');
    }
  };

  // ------------------------------------------------------------------
  // Orders
  // ------------------------------------------------------------------
  const generateInvoiceNumber = () => {
    const year = new Date().getFullYear();
    // Find latest order from current year
    const latestOrder = orders.find(o => o.invoiceNumber?.startsWith(`ORD-${year}-`));
    let nextNum = 1;
    if (latestOrder && latestOrder.invoiceNumber) {
      const parts = latestOrder.invoiceNumber.split('-');
      if (parts.length === 3) {
        nextNum = parseInt(parts[2]) + 1;
      }
    }
    return `ORD-${year}-${nextNum.toString().padStart(3, '0')}`;
  };

  const addOrder = async (order: Omit<Order, 'id' | 'status' | 'invoiceNumber'>) => {
    try {
      const newInvoiceNumber = generateInvoiceNumber();
      const { data, error } = await supabase.from('orders').insert([{
        client_name: order.clientName,
        phone: order.phone,
        design_id: order.designId,
        quantity: order.quantity,
        rate_per_piece: order.ratePerPiece,
        delivery_date: order.deliveryDate,
        status: 'Pending',
        invoice_number: newInvoiceNumber,
        advance: order.advance,
        payment_mode: order.paymentMode,
        gst_percent: order.gstPercent,
        gst_amount: order.gstAmount,
        grand_total: order.grandTotal,
        notes: order.notes,
        amount_paid: order.advance // Initialize amount_paid with advance
      }]).select().single();

      if (error) throw error;
      setOrders(prev => [mapOrderFromDB(data), ...prev]);
      toast.success('Order created');
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Failed to create order');
    }
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      const { error } = await supabase.from('orders').update({
        status: status
      }).eq('id', id);

      if (error) throw error;
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
      toast.success(`Order marked as ${status}`);
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order');
    }
  };

  const updateOrder = async (id: string, updates: Partial<Order>) => {
    try {
      // Map updates to snake_case
      const dbUpdates: any = {};
      if (updates.clientName) dbUpdates.client_name = updates.clientName;
      if (updates.phone) dbUpdates.phone = updates.phone;
      if (updates.designId) dbUpdates.design_id = updates.designId;
      if (updates.quantity) dbUpdates.quantity = updates.quantity;
      if (updates.ratePerPiece) dbUpdates.rate_per_piece = updates.ratePerPiece;
      if (updates.deliveryDate) dbUpdates.delivery_date = updates.deliveryDate;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.invoiceNumber) dbUpdates.invoice_number = updates.invoiceNumber;
      if (updates.advance !== undefined) dbUpdates.advance = updates.advance;
      if (updates.paymentMode) dbUpdates.payment_mode = updates.paymentMode;
      if (updates.gstPercent !== undefined) dbUpdates.gst_percent = updates.gstPercent;
      if (updates.gstAmount !== undefined) dbUpdates.gst_amount = updates.gstAmount;
      if (updates.grandTotal !== undefined) dbUpdates.grand_total = updates.grandTotal;
      if (updates.notes) dbUpdates.notes = updates.notes;
      if (updates.amountPaid !== undefined) dbUpdates.amount_paid = updates.amountPaid;

      const { error } = await supabase.from('orders').update(dbUpdates).eq('id', id);
      
      if (error) throw error;
      setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
      toast.success('Order updated');
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order');
    }
  };

  const deleteOrder = async (id: string) => {
    try {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
      setOrders(prev => prev.filter(o => o.id !== id));
      toast.success('Order deleted');
    } catch (error) {
      console.error('Error deleting order:', error);
      toast.error('Failed to delete order');
    }
  };

  // ------------------------------------------------------------------
  // Purchases
  // ------------------------------------------------------------------
  const addPurchase = async (p: Omit<Purchase, 'id'>) => {
    try {
      const { data, error } = await supabase.from('purchases').insert([{
        date: p.date,
        item_name: p.itemName,
        quantity: p.quantity,
        amount: p.amount,
        vendor: p.vendor,
        supplier_invoice_number: p.supplierInvoiceNumber,
        payment_status: p.paymentStatus,
        amount_paid: p.amountPaid,
        gst_percent: p.gstPercent,
        gst_amount: p.gstAmount,
        total_amount: p.totalAmount,
        category: p.category
      }]).select().single();

      if (error) throw error;
      setPurchases(prev => [mapPurchaseFromDB(data), ...prev]);
      toast.success('Purchase logged');
    } catch (error) {
      console.error('Error adding purchase:', error);
      toast.error('Failed to add purchase');
    }
  };

  const deletePurchase = async (id: string) => {
    try {
      const { error } = await supabase.from('purchases').delete().eq('id', id);
      if (error) throw error;
      setPurchases(prev => prev.filter(p => p.id !== id));
      toast.success('Purchase deleted');
    } catch (error) {
      console.error('Error deleting purchase:', error);
      toast.error('Failed to delete purchase');
    }
  };

  // ------------------------------------------------------------------
  // Expenses
  // ------------------------------------------------------------------
  const addExpense = async (e: Omit<Expense, 'id'>) => {
    try {
      const { data, error } = await supabase.from('expenses').insert([{
        date: e.date,
        type: e.type,
        amount: e.amount,
        notes: e.notes
      }]).select().single();

      if (error) throw error;
      setExpenses(prev => [mapExpenseFromDB(data), ...prev]);
      toast.success('Expense logged');
    } catch (error) {
      console.error('Error adding expense:', error);
      toast.error('Failed to add expense');
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      const { error } = await supabase.from('expenses').delete().eq('id', id);
      if (error) throw error;
      setExpenses(prev => prev.filter(ex => ex.id !== id));
      toast.success('Expense deleted');
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error('Failed to delete expense');
    }
  };

  return (
    <AppContext.Provider value={{
      theme, toggleTheme,
      employees, designs, dailyWork, orders, purchases, expenses, isLoading,
      addEmployee, deleteEmployee,
      addDesign, deleteDesign,
      addDailyWork, deleteDailyWork,
      addOrder, updateOrderStatus, updateOrder, deleteOrder,
      addPurchase, deletePurchase,
      addExpense, deleteExpense
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
