import React from 'react';
import { X, Building2, CheckCircle, Smartphone, CreditCard } from 'lucide-react';

const VNPAYPay = ({ amount, onConfirm, onClose }) => {
  const banks = [
    { name: 'Vietcombank', logo: 'VCB' },
    { name: 'Techcombank', logo: 'TCB' },
    { name: 'BIDV', logo: 'BIDV' },
    { name: 'Agribank', logo: 'AGR' },
    { name: 'MBBank', logo: 'MB' },
    { name: 'TPBank', logo: 'TPB' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-10 duration-300">
        {/* Header */}
        <div className="bg-[#005baa] p-6 text-white flex justify-between items-center">
          <div className="flex items-center space-x-3">
             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center p-1">
              <img src="https://vnpay.vn/wp-content/uploads/2020/07/vnpay-logo.png" alt="VNPAY" className="w-full" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">VNPAY QR/Gate</h3>
              <p className="text-[10px] opacity-80 uppercase tracking-widest font-black">Electronic Payment Gateway</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="flex justify-between items-end mb-8 border-b-2 border-slate-50 pb-6">
            <div>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Total Payment</p>
              <h2 className="text-3xl font-black text-slate-800 tracking-tighter">
                 {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount * 25000)}
              </h2>
            </div>
            <div className="text-right">
                <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Merchant</p>
                <p className="text-slate-700 font-bold text-sm">GameRental_Store</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="flex items-center text-xs font-black uppercase tracking-widest text-slate-500 mb-4">
                <Building2 className="w-4 h-4 mr-2 text-[#005baa]" />
                Select Your Bank
              </h4>
              <div className="grid grid-cols-3 gap-3">
                {banks.map(bank => (
                  <button key={bank.name} className="p-4 border-2 border-slate-100 rounded-2xl hover:border-[#005baa] hover:bg-blue-50/50 transition-all flex flex-col items-center justify-center group">
                    <div className="w-10 h-10 bg-[#005baa]/10 rounded-lg mb-2 flex items-center justify-center font-black text-[#005baa] group-hover:scale-110 transition-transform">
                      {bank.logo}
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">{bank.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#005baa]/5 p-5 rounded-3xl border border-[#005baa]/10 flex items-start space-x-4">
              <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
                <img 
                 src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=VNPAY_PAYMENT_${Math.random()}`} 
                 alt="VNPAY QR" 
                 className="w-16 h-16"
               />
              </div>
              <div className="flex-1">
                <h5 className="text-xs font-black uppercase tracking-widest text-[#005baa] mb-1">Scan for Fast Pay</h5>
                <p className="text-[10px] text-gray-500 leading-relaxed font-medium">Use any Mobile Banking app or wallet supporting <span className="text-[#005baa] font-bold italic">VNPAY-QR</span> to scan and pay instantly.</p>
              </div>
            </div>

             <button 
              onClick={onConfirm}
              className="w-full py-4 bg-[#005baa] text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-lg shadow-[#005baa]/30 hover:shadow-[#005baa]/50 transition-all active:scale-95 flex items-center justify-center space-x-2"
            >
              <CheckCircle className="w-5 h-5" />
              <span>Confirm Payment Success</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VNPAYPay;
