'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/components/providers/app-provider';
import { Card, CardContent } from '@/components/ui/card';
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
import { Plus, Send, Trash2, Link as LinkIcon, Image as ImageIcon, Upload } from 'lucide-react';
import { toast } from "sonner";
import { cn } from '@/lib/utils';

export default function DesignsPage() {
  const { designs, addDesign, deleteDesign } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDesign, setNewDesign] = useState({ name: '', image: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewDesign(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!newDesign.name) {
      toast.error("Design name is required");
      return;
    }
    addDesign({
      name: newDesign.name,
      image: newDesign.image || `https://picsum.photos/seed/${newDesign.name}/400/300`
    });
    setNewDesign({ name: '', image: '' });
    setIsModalOpen(false);
    toast.success("Design added successfully");
  };

  const shareViaWhatsApp = (design: any) => {
    const text = `StoneLedger | View Design: ${design.name}\n${window.location.origin}/design/${design.id}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const copyLink = (id: string) => {
    const url = `${window.location.origin}/design/${id}`;
    navigator.clipboard.writeText(url);
    toast.success('Public link copied to clipboard!');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Design Vault</h1>
          <p className="text-slate-500 mt-1 font-medium">Archive of your jewellery catalog</p>
        </div>
        
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20">
              <Plus className="mr-2 h-5 w-5" />
              Add Design
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] border-none shadow-2xl rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Add New Design</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 dark:text-slate-400 px-1">Design Name</label>
                <Input 
                  placeholder="e.g. Victorian Diamond Pendant" 
                  value={newDesign.name}
                  onChange={(e) => setNewDesign({ ...newDesign, name: e.target.value })}
                  className="rounded-xl h-12"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 dark:text-slate-400 px-1">Design Image</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full aspect-video rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all overflow-hidden relative group"
                >
                  {newDesign.image ? (
                    <>
                      <img src={newDesign.image} className="w-full h-full object-cover" alt="Preview"/>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                        <span className="font-bold flex items-center gap-2 text-sm"><Upload size={18}/> Change Image</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-6">
                      <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-3 text-slate-400">
                        <ImageIcon size={24} />
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Click to upload image</p>
                      <p className="text-xs text-slate-500 mt-1">High quality JPEG or PNG</p>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange} 
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="gap-3">
              <Button variant="outline" className="flex-1 rounded-xl h-12" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button className="flex-1 rounded-xl h-12" onClick={handleSave}>Save Design</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {designs.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-4">
             <ImageIcon className="w-10 h-10 text-slate-400" />
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No designs added yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {designs.map((design) => (
            <Card key={design.id} className="overflow-hidden p-0 group border-none shadow-md hover:shadow-2xl transition-all duration-300 rounded-3xl bg-white dark:bg-slate-800">
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900 relative">
                <img 
                  src={design.image} 
                  alt={design.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none"></div>
              </div>
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 truncate" title={design.name}>{design.name}</h3>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-4">Added {design.date}</p>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => shareViaWhatsApp(design)}
                    className="flex flex-col items-center justify-center p-2 rounded-2xl bg-slate-50 dark:bg-slate-900 hover:bg-green-50 dark:hover:bg-green-950/30 text-slate-500 hover:text-green-600 transition-all active:scale-95"
                    title="Share via WhatsApp"
                  >
                    <Send size={18} />
                    <span className="text-[10px] mt-1.5 font-bold">WhatsApp</span>
                  </button>
                  <button 
                    onClick={() => copyLink(design.id)}
                    className="flex flex-col items-center justify-center p-2 rounded-2xl bg-slate-50 dark:bg-slate-900 hover:bg-primary/5 dark:hover:bg-primary/20 text-slate-500 hover:text-primary transition-all active:scale-95"
                    title="Copy Link"
                  >
                    <LinkIcon size={18} />
                    <span className="text-[10px] mt-1.5 font-bold">Copy Link</span>
                  </button>
                  <button 
                    onClick={() => {
                        deleteDesign(design.id);
                        toast.success("Design deleted");
                    }}
                    className="flex flex-col items-center justify-center p-2 rounded-2xl bg-slate-50 dark:bg-slate-900 hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-500 hover:text-red-600 transition-all active:scale-95"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                    <span className="text-[10px] mt-1.5 font-bold">Delete</span>
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
