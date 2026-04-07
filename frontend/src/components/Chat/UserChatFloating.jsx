import React, { useState, useEffect, useContext } from 'react';
import { MessageSquare, X, Minus, Loader2 } from 'lucide-react';
import { io } from 'socket.io-client';
import { AuthContext } from '../../context/AuthContext';
import ChatBox from './ChatBox';
import api from '../../api/api';

const UserChatFloating = () => {
    const { user } = useContext(AuthContext);
    const [isOpen, setIsOpen] = useState(false);
    const [socket, setSocket] = useState(null);
    const [admin, setAdmin] = useState(null);
    const [loadingAdmin, setLoadingAdmin] = useState(false);

    useEffect(() => {
        if (user && isOpen) {
            // Socket connected to the base server URL (without /api)
            const socketUrl = import.meta.env.VITE_IMAGE_URL || 'http://localhost:5000';
            console.log('Connecting to socket:', socketUrl);
            const newSocket = io(socketUrl);
            
            newSocket.on('connect', () => {
                console.log('Socket connected successfully!', newSocket.id);
                newSocket.emit('join', user._id);
            });

            newSocket.on('connect_error', (err) => {
                console.error('Socket connection error:', err.message);
            });
            
            setSocket(newSocket);
            fetchPrimaryAdmin();

            return () => {
                console.log('Disconnecting socket');
                newSocket.disconnect();
            };
        }
    }, [user, isOpen]);

    const fetchPrimaryAdmin = async () => {
        setLoadingAdmin(true);
        try {
            const { data } = await api.get('/messages/admins');
            if (data && data.length > 0) {
                setAdmin(data[0]); // Pick the first administrator
            }
        } catch (error) {
            console.error('Error fetching admin:', error);
        } finally {
            setLoadingAdmin(false);
        }
    };

    if (!user || user.role === 'admin') return null;

    return (
        <div className="fixed bottom-8 right-8 z-[9999] group shadow-2xl">
            {/* Chat Floating Window */}
            {isOpen && (
                <div className="absolute bottom-20 right-0 w-80 md:w-96 h-[500px] bg-[#0f172a]/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden transition-all duration-300 transform origin-bottom-right">
                    {loadingAdmin ? (
                        <div className="flex flex-col items-center justify-center h-full text-cyan-400">
                            <Loader2 className="w-8 h-8 animate-spin mb-4" />
                            <p className="text-xs font-black uppercase tracking-widest text-white/50">Contacting Support...</p>
                        </div>
                    ) : admin ? (
                        <ChatBox 
                            socket={socket} 
                            currentUser={user} 
                            receiverId={admin._id} 
                            receiverName={admin.name} 
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8">
                            <p className="text-sm font-bold text-gray-400 mb-4">No admins currently available.</p>
                            <button onClick={fetchPrimaryAdmin} className="text-xs font-black text-cyan-400 uppercase tracking-widest border border-cyan-400/20 px-4 py-2 rounded-xl bg-cyan-400/5 hover:bg-cyan-400/10 transition-all">Retry Connection</button>
                        </div>
                    )}
                </div>
            )}

            {/* Floating Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-16 h-16 rounded-3xl flex items-center justify-center text-white transition-all duration-300 shadow-2xl ${
                    isOpen 
                    ? 'bg-red-500 rotate-90 scale-110 shadow-red-500/20' 
                    : 'bg-gradient-to-br from-cyan-400 to-purple-600 hover:scale-110 hover:shadow-cyan-400/40'
                }`}
            >
                {isOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
                
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-5 w-5 bg-cyan-500 border-2 border-[#0f172a] flex items-center justify-center text-[10px] font-black">1</span>
                    </span>
                )}
            </button>
        </div>
    );
};

export default UserChatFloating;
