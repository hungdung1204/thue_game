import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import { 
  CreditCard, Loader2, CheckCircle, ArrowLeft, 
  ShieldCheck, ShieldClose, ShieldAlert, Zap,
  Smartphone, Building2, Gamepad2
} from 'lucide-react';
import VNPAYPay from '../components/Payment/VNPAYPay';

const Checkout = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Payment states
  const [paymentMethod, setPaymentMethod] = useState('vnpay'); // Only vnpay
  const [showVNPAYModal, setShowVNPAYModal] = useState(false);
  const [selectedReward, setSelectedReward] = useState(null);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
    } catch (error) {
      console.error('Error fetching product for checkout:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDiscount = () => {
    if (!selectedReward || !product) return 0;
    const itemName = selectedReward.itemName;
    const subTotal = product.pricePerHour; // 1 hour rental by default in this checkout
    
    if (itemName.includes('Voucher 5.000đ')) return 5000 / 25000;
    if (itemName.includes('Voucher 10.000đ')) return 10000 / 25000;
    if (itemName.includes('Voucher 20.000đ')) return 20000 / 25000;
    if (itemName.includes('Giảm giá 10%')) return subTotal * 0.1;
    if (itemName.includes('Giảm giá 20%')) return subTotal * 0.2;
    if (itemName.includes('Giảm giá 50%')) return subTotal * 0.5;
    if (itemName.includes('Thuê acc miễn phí 1 giờ')) return product.pricePerHour;
    if (itemName.includes('Thuê acc miễn phí 3 giờ')) return product.pricePerHour; // Only applies to 1h currently as per code
    if (itemName.includes('Hoàn tiền 100%')) return subTotal;
    
    return 0;
  };

  const discountAmount = calculateDiscount();
  const finalAmount = Math.max(0, (product?.pricePerHour || 0) + 2.50 - discountAmount);

  const handleInitialPaymentClick = () => {
    // Chuyển hướng thẳng tới VNPAY Sandbox
    processActualOrder();
  };

  const processActualOrder = async () => {
    setProcessing(true);
    setShowVNPAYModal(false);
    
    try {
      // 1. Tạo đơn hàng trước (ở trạng thái chờ)
      const orderRes = await api.post('/orders', { 
        productId: id, 
        rentalTime: 1,
        rewardId: selectedReward?._id
      });
      const orderId = orderRes.data._id;
      const actualAmount = orderRes.data.totalAmount + 2.50; // Total calculated by server + fee

      // 2. Lấy URL VNPAY
      const response = await api.post('/payments/vnpay_url', {
        orderId,
        amount: actualAmount,
        bankCode: '' // Để trống để VNPAY cho chọn ngân hàng
      });

      if (response.data.code === '00') {
        // CHUYỂN HƯỚNG THẬT ĐẾN VNPAY
        window.location.href = response.data.data;
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      alert('Thanh toán thất bại: ' + (error.response?.data?.message || error.message));
      setProcessing(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mx-auto mb-4" />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Initializing Secure Gateway...</p>
      </div>
    </div>
  );

  if (!product) return <div className="py-20 text-center text-white">Invalid product selection.</div>;

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-32 text-center animate-in fade-in duration-700">
        <div className="inline-flex p-6 rounded-[2.5rem] bg-green-500/10 text-green-500 mb-8 shadow-2xl shadow-green-500/10 border border-green-500/20">
          <CheckCircle className="w-20 h-20" />
        </div>
        <h1 className="text-5xl font-black text-white mb-6 uppercase tracking-tighter italic">Rental Verified!</h1>
        <p className="text-gray-400 text-lg mb-12 max-w-md mx-auto leading-relaxed font-medium">
          Your payment has been processed securely via <span className="text-white font-bold">{paymentMethod.toUpperCase()}</span>.
          Account credentials are now visible in your dashboard.
        </p>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 justify-center">
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-10 py-5 rounded-[2rem] bg-gradient-to-r from-cyan-500 to-purple-600 hover:shadow-[0_0_40px_rgba(34,211,238,0.3)] text-white font-black uppercase tracking-widest text-xs transition-all active:scale-95"
          >
            Access Dashboard
          </button>
          <button 
            onClick={() => navigate('/')}
            className="px-10 py-5 rounded-[2rem] bg-white/5 border border-white/10 hover:bg-white/10 text-white font-black uppercase tracking-widest text-xs transition-all"
          >
            Rent More
          </button>
        </div>
      </div>
    );
  }

  const availableRewards = user?.rewards?.filter(r => r.itemName !== 'Chúc bạn may mắn lần sau') || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-white mb-12 transition-colors group font-black uppercase tracking-widest text-[10px]">
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Return to Gallery
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Product & Info */}
        <div className="lg:col-span-7 space-y-10">
          <section>
            <div className="flex items-center space-x-3 mb-8">
               <div className="w-1.5 h-8 bg-cyan-500 rounded-full"></div>
               <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">Order <span className="text-cyan-400">Inventory</span></h2>
            </div>
            <div className="bg-[#1e293b]/40 backdrop-blur-xl rounded-[3rem] border border-white/10 p-8 flex items-center space-x-8 shadow-2xl hover:border-cyan-500/30 transition-colors">
              <div className="relative group">
                <div className="absolute -inset-2 bg-cyan-500/20 rounded-[2rem] blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                <img src={product.image ? `${import.meta.env.VITE_IMAGE_URL}${product.image}` : 'https://via.placeholder.com/150'} className="relative w-32 h-32 rounded-[2rem] object-cover ring-4 ring-white/5" alt={product.title} />
              </div>
              <div>
                <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-lg text-[9px] font-black uppercase tracking-widest mb-2 inline-block border border-cyan-500/20">High Performance</span>
                <h3 className="text-2xl font-black text-white tracking-tight leading-none mb-2">{product.title}</h3>
                <p className="text-gray-500 text-sm font-bold uppercase tracking-widest flex items-center">
                   <Gamepad2 className="w-4 h-4 mr-2" /> {product.game?.name}
                </p>
                <div className="mt-4 flex items-baseline space-x-2">
                   <span className="text-2xl font-black text-cyan-400">${product.pricePerHour}</span>
                   <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">/ Session</span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center space-x-3 mb-8">
               <div className="w-1.5 h-8 bg-purple-500 rounded-full"></div>
               <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">Payment <span className="text-purple-400">Gateway</span></h2>
            </div>
            <div className="grid grid-cols-1">
              {/* VNPAY Option */}
              <div 
                className="group relative p-8 rounded-[2.5rem] border-2 border-[#005baa] bg-[#005baa]/5 shadow-[0_0_40px_rgba(0,91,170,0.15)] scale-[1.02]"
              >
                <div className="flex flex-col space-y-4">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center p-2 shadow-lg">
                    <img src="https://vnpay.vn/wp-content/uploads/2020/07/vnpay-logo.png" alt="VNPAY" className="w-full" />
                  </div>
                  <div>
                    <h4 className="font-black text-lg text-white tracking-tight">VNPAY National Portal</h4>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Secure Default Gateway</p>
                  </div>
                </div>
                <div className="absolute top-6 right-6 w-6 h-6 rounded-full bg-[#005baa] flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-white"></div>
                </div>
              </div>
            </div>
          </section>

          {/* Vouchers Section */}
          <section>
             <div className="flex items-center space-x-3 mb-8 text-white">
                <div className="w-1.5 h-8 bg-yellow-500 rounded-full"></div>
                <h2 className="text-2xl font-black uppercase tracking-tighter italic">Apply <span className="text-yellow-400">Rewards</span></h2>
             </div>
             
             {availableRewards.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {availableRewards.map((r, i) => (
                      <div 
                        key={i}
                        onClick={() => setSelectedReward(selectedReward === r ? null : r)}
                        className={`p-6 rounded-3xl border-2 cursor-pointer transition-all ${
                          selectedReward?._id === r._id 
                          ? 'bg-yellow-500/10 border-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.2)]' 
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                        }`}
                      >
                         <div className="flex items-center justify-between">
                            <span className="font-black text-white uppercase tracking-widest text-xs">{r.itemName}</span>
                            {selectedReward?._id === r._id && <div className="w-4 h-4 bg-yellow-500 rounded-full" />}
                         </div>
                         <div className="text-[9px] text-gray-500 font-bold mt-2 uppercase tracking-widest">Won on {new Date(r.wonAt).toLocaleDateString()}</div>
                      </div>
                   ))}
                </div>
             ) : (
                <div className="bg-white/5 rounded-3xl p-10 border border-dashed border-white/10 text-center">
                   <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">No rewards available. Try your luck at the spin wheel!</p>
                </div>
             )}
          </section>
        </div>

        {/* Right: Summary & Action */}
        <div className="lg:col-span-5">
          <div className="bg-[#1e293b]/60 backdrop-blur-3xl rounded-[3.5rem] border border-white/10 p-10 shadow-2xl sticky top-24">
            <h3 className="text-2xl font-black text-white mb-10 tracking-tighter uppercase italic">Secure Summary</h3>
            
            <div className="space-y-6 mb-12">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-bold uppercase tracking-widest">Account Value</span>
                <span className="text-white font-black">${product.pricePerHour}.00</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-bold uppercase tracking-widest">Server Fee (Gas)</span>
                <span className="text-white font-black">$2.50</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-sm text-yellow-400">
                  <span className="font-bold uppercase tracking-widest">Discount Applied</span>
                  <span className="font-black">-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="h-px bg-white/5 my-6"></div>
              <div className="flex justify-between items-end">
                <div>
                  <span className="text-[10px] text-cyan-400 font-black uppercase tracking-widest block mb-1">Final Amount</span>
                  <span className="text-4xl font-black text-white tracking-tighter italic">${finalAmount.toFixed(2)}</span>
                </div>
                <div className="text-right">
                   <ShieldCheck className="w-8 h-8 text-green-500 ml-auto mb-1" />
                   <span className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em]">Secured</span>
                </div>
              </div>
            </div>

            <button 
              onClick={handleInitialPaymentClick}
              disabled={processing}
              className="w-full py-6 rounded-3xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center space-x-3 transition-all active:scale-[0.98] bg-[#005baa] shadow-[0_0_30px_rgba(0,91,170,0.3)] text-white"
            >
              {processing ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-white" />
                  <span>Execute {paymentMethod.toUpperCase()} Pay</span>
                </>
              )}
            </button>

            <div className="mt-8 grid grid-cols-2 gap-4">
               <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center space-x-3">
                  <ShieldCheck className="w-5 h-5 text-green-500/50" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-gray-500">Anti-Fraud 2.0</span>
               </div>
               <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center space-x-3">
                  <Smartphone className="w-5 h-5 text-cyan-500/50" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-gray-500">Auth-ID Verified</span>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modals */}
      {showVNPAYModal && (
        <VNPAYPay 
          amount={finalAmount} 
          onConfirm={processActualOrder}
          onClose={() => setShowVNPAYModal(false)}
        />
      )}

      {/* Subtext */}
      <div className="mt-16 text-center max-w-2xl mx-auto">
        <p className="text-gray-600 text-[10px] font-bold uppercase tracking-widest leading-relaxed px-10">
          By proceeding, you authorize the encryption of your transaction data. Our system uses end-to-end proprietary algorithms to secure your session. Rent responsibly.
        </p>
      </div>
    </div>
  );
};

export default Checkout;
