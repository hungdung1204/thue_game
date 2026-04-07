import React from 'react';
import { X, Smartphone, CheckCircle, Info } from 'lucide-react';

const MoMoPay = ({ amount, onConfirm, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="bg-[#ae2070] p-6 text-white flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <img src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" alt="MoMo" className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-bold text-lg">MoMo E-Wallet</h3>
              <p className="text-xs opacity-80 uppercase tracking-widest font-bold">Secure Payment</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 text-center">
          <div className="mb-6">
            <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-1">Amount to pay</p>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount * 25000)}
            </h2>
            <p className="text-[10px] text-gray-400 mt-1 italic">(Rate: 1 USD = 25,000 VND)</p>
          </div>

          {/* Simulated QR */}
          <div className="relative inline-block p-4 bg-slate-100 rounded-3xl mb-8 group">
            <div className="w-48 h-48 bg-white rounded-2xl flex items-center justify-center overflow-hidden border-4 border-white shadow-inner">
               <img 
                 src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MOMO_PAYMENT_${Math.random()}`} 
                 alt="MoMo QR" 
                 className="w-full h-full opacity-90"
               />
            </div>
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/60 backdrop-blur-[2px] rounded-3xl">
              <p className="text-[#ae2070] font-black text-xs uppercase tracking-widest">Scan with MoMo App</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start space-x-3 text-left bg-slate-50 p-4 rounded-2xl">
              <Info className="w-5 h-5 text-blue-500 mt-0.5" />
              <p className="text-xs text-gray-600 leading-relaxed font-medium">
                Please open your MoMo app, select <span className="text-[#ae2070] font-bold">"Scan QR"</span> and scan the code above to complete your rental.
              </p>
            </div>

            <button 
              onClick={onConfirm}
              className="w-full py-4 bg-[#ae2070] text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-lg shadow-[#ae2070]/30 hover:shadow-[#ae2070]/50 transition-all active:scale-95 flex items-center justify-center space-x-2"
            >
              <CheckCircle className="w-5 h-5" />
              <span>I have completed payment</span>
            </button>
            
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
              Secured by MoMo & PCI-DSS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoMoPay;
