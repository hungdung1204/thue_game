import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/api';
import { Ticket, Coins, RefreshCw, Gift, Sparkles, ChevronRight, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const segments = [
    'Chúc bạn may mắn lần sau',
    'Voucher 5.000đ',
    'Voucher 10.000đ',
    'Voucher 20.000đ',
    'Giảm giá 10%',
    'Giảm giá 20%',
    'Giảm giá 50%',
    'Thuê acc miễn phí 1 giờ',
    'Thuê acc miễn phí 3 giờ',
    'Acc VIP 1 ngày',
    'Acc VIP 3 ngày',
    'Hoàn tiền 100% (1 đơn)'
];

const SpinWheel = () => {
    const { user, refreshUser } = useContext(AuthContext);
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [result, setResult] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/');
        } else {
            refreshUser(); // fetch the latest tickets when visiting page
        }
    }, []);

    const handleSpin = async () => {
        if (isSpinning || !user || user.spinTickets <= 0) return;

        setIsSpinning(true);
        setResult(null);
        setShowModal(false);

        try {
            const { data } = await api.post('/users/spin');
            
            // Calculate rotation to land on the correct segment
            const targetIndex = segments.indexOf(data.reward);
            // Each segment is 30 degrees (360 / 12)
            // If targetIndex = 0, we want it to land at the top (0 degrees).
            // Actually, we must spin it many times (e.g., 5 full circles = +1800 deg)
            // But beware, moving backwards (subtracting degrees) based on selection so the pointer at TOP hits the item.
            // If the wheel spins clockwise, the segment index * 30 is its position clockwise. To bring it to top, subtract index * 30.
            const extraSpins = 360 * 6; // 6 full circles
            // Add a slight random offset so it doesn't always land in the exact dead center of the slice
            const randomOffset = Math.floor(Math.random() * 20) - 10; 
            const finalRotation = rotation + extraSpins + (360 - (targetIndex * 30)) + randomOffset;

            setRotation(finalRotation);

            // Wait for animation to finish (4s)
            setTimeout(() => {
                setIsSpinning(false);
                setResult(data.reward);
                setShowModal(true);
                refreshUser(); // update ticket count and rewards instantly locally
            }, 4000);

        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Có lỗi xảy ra');
            setIsSpinning(false);
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#0f172a] text-white pt-24 pb-12 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0f172a] via-[#0f172a] to-blue-900/20 -z-10"></div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-black uppercase tracking-tighter italic mb-4 flex items-center justify-center space-x-4">
                        <Sparkles className="text-yellow-400 w-10 h-10" />
                        <span className="bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">Lucky</span>
                        <span className="text-white">Spin</span>
                        <Sparkles className="text-yellow-400 w-10 h-10" />
                    </h1>
                    <p className="text-gray-400 uppercase tracking-widest text-sm font-bold">Spin the wheel and claim your ultimate rewards</p>
                    
                    <div className="mt-8 inline-flex items-center space-x-3 bg-white/5 border border-white/10 rounded-full px-6 py-3">
                        <Ticket className="w-5 h-5 text-cyan-400" />
                        <span className="font-black uppercase tracking-widest text-sm">Tickets Remaining:</span>
                        <span className="text-2xl font-black text-cyan-400 leading-none">{user.spinTickets || 0}</span>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row items-center justify-center gap-16 lg:gap-32">
                    
                    {/* Wheel Section */}
                    <div className="relative">
                        {/* Pointer Indicator */}
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20 w-8 h-8 rotate-180 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]">
                            <svg viewBox="0 0 24 24" fill="#22d3ee" className="w-full h-full"><path d="M12 2L2 22h20L12 2z"/></svg>
                        </div>

                        {/* Glowing Ring */}
                        <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-cyan-500 via-purple-500 to-yellow-500 opacity-20 blur-xl animate-pulse"></div>
                        
                        {/* The Wheel */}
                        <div 
                            className="relative w-[340px] h-[340px] md:w-[450px] md:h-[450px] rounded-full border-8 border-[#1e293b] shadow-[0_0_50px_rgba(0,0,0,0.8)] z-10 transition-transform overflow-hidden bg-[#0f172a]"
                            style={{ 
                                transform: `rotate(${rotation}deg)`,
                                transitionTimingFunction: 'cubic-bezier(0.17, 0.67, 0.12, 0.99)',
                                transitionDuration: isSpinning ? '4000ms' : '0ms'
                            }}
                        >
                            {/* Inner conic gradient */}
                            <div className="w-full h-full rounded-full" style={{
                                background: 'conic-gradient(from -15deg, #1e293b 0deg 30deg, #0f172a 30deg 60deg, #1e293b 60deg 90deg, #0f172a 90deg 120deg, #1e293b 120deg 150deg, #0f172a 150deg 180deg, #1e293b 180deg 210deg, #0f172a 210deg 240deg, #1e293b 240deg 270deg, #0f172a 270deg 300deg, #1e293b 300deg 330deg, #0f172a 330deg 360deg)'
                            }}>
                                {/* Segments Text */}
                                {segments.map((segment, i) => (
                                    <div 
                                        key={i} 
                                        className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[50%] origin-bottom flex justify-center pt-4"
                                        style={{ transform: `rotate(${i * 30}deg)` }}
                                    >
                                        <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[#94a3b8] flex flex-col items-center select-none" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
                                            {segment}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            
                            {/* Center Dot */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-[#0f172a] border-4 border-cyan-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.5)]">
                                <Sparkles className="w-6 h-6 text-cyan-400" />
                            </div>
                        </div>

                        {/* Spin Button */}
                        <div className="mt-12 text-center">
                            <button
                                onClick={handleSpin}
                                disabled={isSpinning || user.spinTickets <= 0}
                                className={`px-12 py-4 rounded-full font-black uppercase tracking-[0.3em] text-sm transition-all relative group overflow-hidden ${
                                    isSpinning || user.spinTickets <= 0 
                                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                                    : 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-[0_0_30px_rgba(234,179,8,0.4)] hover:shadow-[0_0_50px_rgba(234,179,8,0.6)] hover:scale-105 active:scale-95'
                                }`}
                            >
                                {isSpinning ? 'Spinning...' : 'SPIN NOW'}
                            </button>
                        </div>
                    </div>

                    {/* Reward History */}
                    <div className="bg-[#1e293b]/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-white/10">
                            <Trophy className="w-6 h-6 text-yellow-400" />
                            <h3 className="text-lg font-black uppercase tracking-widest text-white">Your Arsenal</h3>
                        </div>

                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {!user.rewards || user.rewards.length === 0 ? (
                                <div className="text-center py-10 opacity-50">
                                    <Gift className="w-12 h-12 mx-auto mb-3" />
                                    <p className="text-xs font-black uppercase tracking-widest">No rewards yet</p>
                                </div>
                            ) : (
                                [...user.rewards].reverse().map((r, i) => (
                                    <div key={i} className="flex flex-col bg-white/5 border border-white/10 rounded-2xl p-4">
                                        <div className="font-black text-cyan-400 uppercase tracking-widest text-xs">{r.itemName}</div>
                                        <div className="text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-widest">{new Date(r.wonAt).toLocaleString()}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                </div>
            </div>

            {/* Modal Result */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-[#1e293b] border border-cyan-500/30 rounded-3xl p-10 max-w-sm w-full text-center shadow-[0_0_100px_rgba(34,211,238,0.2)] animate-in zoom-in duration-300">
                        {result === 'Chúc bạn may mắn lần sau' ? (
                            <>
                                <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <RefreshCw className="w-10 h-10 text-gray-500" />
                                </div>
                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Almost!</h3>
                                <p className="text-gray-400 font-bold text-sm tracking-widest uppercase mb-8">Good luck next time.</p>
                            </>
                        ) : (
                            <>
                                <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(234,179,8,0.5)]">
                                    <Gift className="w-10 h-10 text-white" />
                                </div>
                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Jackpot!</h3>
                                <p className="text-cyan-400 font-black text-lg tracking-widest uppercase mb-8">{result}</p>
                            </>
                        )}
                        <button 
                            onClick={() => setShowModal(false)}
                            className="w-full py-4 bg-white/10 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/20 transition-all"
                        >
                            Continue
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SpinWheel;
