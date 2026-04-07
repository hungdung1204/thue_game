import React, { useEffect, useState, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../api/api';
import { CheckCircle, XCircle, Loader2, ArrowRight } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

const PaymentResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshUser } = useContext(AuthContext);
  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'failed'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const queryParams = location.search;
        // Gọi backend để verify chữ ký VNPAY và cập nhật DB
        const { data } = await api.get(`/payments/vnpay_return${queryParams}`);
        
        if (data.code === '00') {
          setStatus('success');
          setMessage('Thanh toán thành công! Tài khoản game đã được kích hoạt.');
          if (refreshUser) {
             await refreshUser();
          }
        } else {
          setStatus('failed');
          setMessage('Thanh toán thất bại: ' + data.message);
        }
      } catch (error) {
        console.error('Verification error:', error);
        setStatus('failed');
        setMessage(error.response?.data?.message || 'Có lỗi xảy ra trong quá trình xác thực.');
      }
    };

    verifyPayment();
  }, [location]);

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-[#1e293b]/60 backdrop-blur-3xl rounded-[3rem] border border-white/10 p-10 text-center shadow-2xl">
        {status === 'verifying' && (
          <div className="py-10">
            <Loader2 className="w-16 h-16 text-cyan-500 animate-spin mx-auto mb-6" />
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">Verifying Secure Pay</h2>
            <p className="text-gray-500 text-sm mt-2 font-bold uppercase tracking-widest">Checking with VNPAY Gateway...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="animate-in fade-in zoom-in duration-500">
            <div className="w-24 h-24 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20 shadow-lg shadow-green-500/10">
              <CheckCircle className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic mb-4">Payment Success</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-8 font-medium">
              Congratulations! Your gaming session is ready. You can now access your account details from the dashboard.
            </p>
            <button 
              onClick={() => navigate('/dashboard')}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {status === 'failed' && (
          <div className="animate-in fade-in zoom-in duration-500">
            <div className="w-24 h-24 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20 shadow-lg shadow-red-500/10">
              <XCircle className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic mb-4">Payment Failed</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-8 font-medium">{message}</p>
            <button 
              onClick={() => navigate('/')}
              className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all"
            >
              Back to Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentResult;
