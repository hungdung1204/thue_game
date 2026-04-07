import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import { 
  ShieldCheck, Clock, Zap, Star, MessageCircle, 
  ChevronRight, ArrowLeft, Gamepad2, Info 
} from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRent = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/checkout/${id}`);
    }
  };

  if (loading) return <div className="py-40 text-center animate-pulse">Loading product details...</div>;
  if (!product) return <div className="py-40 text-center">Product not found.</div>;

  return (
    <div className="bg-[#0f172a] text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-400 hover:text-white mb-8 transition-colors group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Shop
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: Images */}
          <div className="space-y-6">
            <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-slate-900 aspect-video">
              <img 
                src={product.image ? `${import.meta.env.VITE_IMAGE_URL}${product.image}` : 'https://via.placeholder.com/800x450'} 
                alt={product.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-sm font-bold text-cyan-400 border border-white/10">
                {product.category?.name}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="aspect-square rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/50 transition-all cursor-pointer overflow-hidden">
                  <img src={product.image ? `${import.meta.env.VITE_IMAGE_URL}${product.image}` : 'https://via.placeholder.com/150'} className="w-full h-full object-cover opacity-60 hover:opacity-100" />
                </div>
              ))}
            </div>
          </div>

          {/* Right: Info */}
          <div className="flex flex-col">
            <div className="mb-8">
              <div className="flex items-center space-x-2 text-cyan-400 text-sm font-bold uppercase tracking-widest mb-4">
                <Gamepad2 className="w-4 h-4" /> <span>Premium Account</span>
              </div>
              <h1 className="text-4xl font-extrabold mb-4 leading-tight">{product.title}</h1>
              <div className="flex items-center space-x-4 text-sm mb-6">
                <div className="flex items-center text-yellow-400"><Star className="w-4 h-4 fill-current mr-1" /> 4.9 (124 reviews)</div>
                <div className="text-gray-500">|</div>
                <div className="text-green-400 flex items-center"><ShieldCheck className="w-4 h-4 mr-1" /> Verified Safe</div>
              </div>
              <p className="text-gray-400 text-lg leading-relaxed">
                {product.description || 'This high-end gaming account features legendary skins, high rank, and complete security. Fully verified and ready for instant rental.'}
              </p>
            </div>

            <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-3xl border border-white/10 p-8 mb-8 space-y-6">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-1">Rental Price</div>
                  <div className="text-4xl font-extrabold">${product.pricePerHour} <span className="text-xl text-gray-500 font-medium">/ hour</span></div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-cyan-400 bg-cyan-400/10 px-3 py-1 rounded-full mb-1">SAVE 20%</div>
                  <div className="text-lg font-bold text-white">$12.00 / day</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Availability</div>
                  <div className="font-bold text-white">Instant Access</div>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                  <Zap className="w-5 h-5 text-cyan-400" />
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Delivery</div>
                  <div className="font-bold text-white">Automated</div>
                </div>
              </div>

              <button 
                onClick={handleRent}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] text-white font-bold text-xl flex items-center justify-center space-x-2 transition-all group mt-6"
              >
                <span>Rent This Account</span> <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="flex items-center justify-center space-x-8 text-sm text-gray-500 italic">
              <div className="flex items-center"><ShieldCheck className="w-4 h-4 mr-1 text-green-500" /> Secure Checkout</div>
              <div className="flex items-center"><MessageCircle className="w-4 h-4 mr-1 text-cyan-400" /> 24/7 Support</div>
            </div>
          </div>
        </div>

        {/* Account Details Tab */}
        <div className="mt-20">
          <div className="flex items-center space-x-8 border-b border-white/5 mb-10">
            <button className="pb-4 border-b-2 border-cyan-400 text-cyan-400 font-bold">Account Specifications</button>
            <button className="pb-4 text-gray-500 hover:text-white font-bold transition-all">Reviews (124)</button>
            <button className="pb-4 text-gray-500 hover:text-white font-bold transition-all">Support</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="md:col-span-2 bg-[#1e293b]/20 backdrop-blur-md rounded-3xl border border-white/5 p-8">
              <h3 className="text-2xl font-bold mb-6 flex items-center"><Info className="w-6 h-6 mr-3 text-cyan-400" /> Detailed Info</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Region</span> <span className="font-bold">Asia / Vietnam</span></div>
                  <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Rank</span> <span className="font-bold text-purple-400">Immortal 3</span></div>
                  <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Level</span> <span className="font-bold">245</span></div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Skins</span> <span className="font-bold text-cyan-400">12Premium + 48Regular</span></div>
                  <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Agents</span> <span className="font-bold">All Unlocked</span></div>
                  <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-gray-500">Safety</span> <span className="font-bold text-green-400">100% Guaranteed</span></div>
                </div>
              </div>
            </div>
            <div className="md:col-span-1 space-y-6">
              <div className="bg-gradient-to-br from-cyan-900/20 to-purple-900/20 rounded-3xl border border-white/10 p-8 text-center border-dashed">
                <h4 className="font-bold mb-2">Have questions?</h4>
                <p className="text-sm text-gray-400 mb-6 font-medium">Our 24/7 support team is here to help you with the rental process.</p>
                <button className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all border border-white/10">Chat with support</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
