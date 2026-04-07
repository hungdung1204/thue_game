import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import { 
  User, ClipboardList, Bell, Settings, LogOut, 
  Clock, ShieldCheck, Gamepad2, CreditCard, ChevronRight 
} from 'lucide-react';
import UserChatFloating from '../components/Chat/UserChatFloating';

const UserDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const { data } = await api.get('/orders');
      setRentals(data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="py-20 text-center">Please login to view your dashboard.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-3xl border border-white/10 p-6 text-center shadow-2xl">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 mx-auto mb-4 flex items-center justify-center border-4 border-[#0f172a] shadow-xl">
              <User className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1 uppercase tracking-tighter">{user.name}</h2>
            <p className="text-gray-400 text-xs mb-6 font-medium">{user.email}</p>
            <div className="flex flex-col space-y-2">
              <button className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-black uppercase tracking-widest flex items-center justify-center space-x-2 transition-all">
                <Settings className="w-4 h-4" /> <span>Edit Profile</span>
              </button>
            </div>
          </div>

          <div className="bg-[#1e293b]/20 backdrop-blur-md rounded-3xl border border-white/5 overflow-hidden">
            <div className="flex flex-col">
              <button className="px-6 py-4 flex items-center space-x-3 text-cyan-400 border-l-4 border-cyan-400 bg-cyan-400/10 group">
                <ClipboardList className="w-5 h-5" /> <span className="font-black uppercase tracking-widest text-xs">My Rentals</span>
              </button>
              <button className="px-6 py-4 flex items-center space-x-3 text-gray-500 hover:text-white hover:bg-white/5 transition-all group">
                <Bell className="w-5 h-5 group-hover:text-cyan-400" /> <span className="font-black uppercase tracking-widest text-xs">Notifications</span>
              </button>
              <button className="px-6 py-4 flex items-center space-x-3 text-gray-500 hover:text-white hover:bg-white/5 transition-all group">
                <CreditCard className="w-5 h-5 group-hover:text-cyan-400" /> <span className="font-black uppercase tracking-widest text-xs">Wallet</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Your <span className="text-cyan-400">Activity</span></h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex items-center space-x-4">
              <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 shadow-lg shadow-cyan-500/10"><Gamepad2 className="w-6 h-6" /></div>
              <div>
                <div className="text-2xl font-black text-white leading-none mb-1">{rentals.length}</div>
                <div className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Total Rentals</div>
              </div>
            </div>
            <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex items-center space-x-4">
              <div className="p-3 rounded-2xl bg-green-500/10 text-green-400 shadow-lg shadow-green-500/10"><Clock className="w-6 h-6" /></div>
              <div>
                <div className="text-2xl font-black text-white leading-none mb-1">{rentals.reduce((acc, curr) => acc + curr.rentalTime, 0)}h</div>
                <div className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Total Hours</div>
              </div>
            </div>
            <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex items-center space-x-4">
              <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 shadow-lg shadow-purple-500/10"><ShieldCheck className="w-6 h-6" /></div>
              <div>
                <div className="text-2xl font-black text-white leading-none mb-1">Secure</div>
                <div className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Rental Status</div>
              </div>
            </div>
          </div>

          <div className="bg-[#1e293b]/20 backdrop-blur-md rounded-3xl border border-white/5 p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <ClipboardList className="w-32 h-32 text-white" />
            </div>
            <h3 className="text-xl font-black text-white mb-8 uppercase tracking-widest border-b border-white/5 pb-4">Recent active rentals</h3>
            
            {loading ? (
              <div className="py-20 text-center text-gray-500 animate-pulse font-black uppercase tracking-widest text-sm">Synchronizing Data...</div>
            ) : rentals.length > 0 ? (
              <div className="space-y-4">
                {rentals.map(item => {
                  const expireTime = new Date(item.createdAt).getTime() + (item.rentalTime * 3600 * 1000);
                  const remainingMs = expireTime - Date.now();
                  const isExpired = item.status === 'completed' || item.status === 'cancelled' || remainingMs <= 0;
                  
                  let remainingText = '';
                  if (isExpired) {
                    remainingText = 'Expired';
                  } else {
                    const remainingHours = Math.floor(remainingMs / 3600000);
                    const remainingMinutes = Math.floor((remainingMs % 3600000) / 60000);
                    remainingText = remainingHours > 0 ? `${remainingHours}h ${remainingMinutes}m left` : `${remainingMinutes}m left`;
                  }

                  return (
                  <div key={item._id} className={`flex items-center justify-between p-5 bg-white/[0.03] border border-white/5 rounded-2xl group transition-all ${isExpired ? 'opacity-60 grayscale' : 'hover:border-cyan-400/30 hover:bg-white/[0.05]'}`}>
                    <div className="flex items-center space-x-5">
                      <div className="relative">
                        <img 
                          src={item.productId?.image ? `${import.meta.env.VITE_IMAGE_URL}${item.productId.image}` : 'https://via.placeholder.com/60'} 
                          className="w-14 h-14 rounded-xl object-cover border border-white/10 group-hover:scale-105 transition-transform" 
                          alt="Cover"
                        />
                        {!isExpired && <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-[#0f172a]"></div>}
                      </div>
                      <div>
                        <div className="font-black text-white group-hover:text-cyan-400 transition-colors uppercase tracking-tight">{item.productId?.title || 'Account Information'}</div>
                        <div className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em]">{item.productId?.rank || 'N/A Rank'}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className={`text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded border ${!isExpired ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.2)]' : 'bg-gray-500/10 text-gray-500 border-gray-500/20'}`}>
                        {remainingText}
                      </div>
                      <div className="text-sm font-black text-white mt-2 tracking-tighter">{item.rentalTime} Hours</div>
                      <div className="text-[10px] text-gray-600 font-bold mt-1">Ordered on {new Date(item.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                )})}
              </div>
            ) : (
              <div className="py-20 text-center">
                <div className="text-gray-600 font-black uppercase tracking-widest mb-4">No active rentals found.</div>
                <Link to="/" className="inline-block px-8 py-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-black uppercase tracking-widest text-xs rounded-xl hover:bg-cyan-500/20 transition-all">Rent an account now</Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <UserChatFloating />
    </div>
  );
};

export default UserDashboard;
