import React, { useState, useEffect, useContext } from 'react';
import { MessageSquare, User, Search, Filter, Clock, Loader2, AlertCircle } from 'lucide-react';
import { io } from 'socket.io-client';
import { AuthContext } from '../../context/AuthContext';
import ChatBox from './ChatBox';
import api from '../../api/api';

const AdminChatPanel = () => {
    const { user } = useContext(AuthContext);
    const [conversations, setConversations] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [socket, setSocket] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            const socketUrl = import.meta.env.VITE_IMAGE_URL || 'http://localhost:5000';
            console.log('Admin Connecting to socket:', socketUrl);
            const newSocket = io(socketUrl);
            
            newSocket.on('connect', () => {
                console.log('Admin Socket connected!', newSocket.id);
                newSocket.on('error', (err) => console.error('Socket error:', err));
                newSocket.emit('join', user._id);
            });

            newSocket.on('connect_error', (err) => {
                console.error('Admin Socket connection error:', err.message);
            });
            
            setSocket(newSocket);
            fetchConversations();

            return () => {
                console.log('Disconnecting Admin socket');
                newSocket.disconnect();
            };
        }
    }, [user]);

    const fetchConversations = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/messages');
            setConversations(data);
        } catch (error) {
            console.error('Error fetching conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!user || user.role !== 'admin') return null;

    return (
        <div className="flex h-[700px] bg-[#1e293b]/20 backdrop-blur-md rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
            {/* Sidebar: User List */}
            <div className="w-80 border-r border-white/5 flex flex-col">
                <div className="p-6 border-b border-white/5 bg-white/5">
                    <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-4 flex items-center">
                        <MessageSquare className="w-5 h-5 mr-2 text-cyan-400" />
                        Messages <span className="ml-2 px-2 py-0.5 bg-cyan-500 rounded text-[10px]">{conversations.length}</span>
                    </h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input 
                            type="text" 
                            placeholder="Search user..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-cyan-400 transition-all"
                        />
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto custom-scrollbar">
                    {loading ? (
                        <div className="flex items-center justify-center p-12">
                            <Loader2 className="w-6 h-6 animate-spin text-cyan-400 opacity-50" />
                        </div>
                    ) : conversations.length > 0 ? (
                        conversations.map((conv) => (
                            <button
                                key={conv.userId}
                                onClick={() => setSelectedUser(conv)}
                                className={`w-full p-4 flex items-center space-x-4 border-b border-white/5 transition-all hover:bg-white/5 ${
                                    selectedUser?.userId === conv.userId ? 'bg-cyan-500/10 border-l-4 border-cyan-400' : ''
                                }`}
                            >
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-cyan-900/20">
                                    <User size={24} />
                                </div>
                                <div className="flex-grow text-left">
                                    <div className="flex justify-between items-start mb-1">
                                        <div className="font-bold text-white text-sm uppercase tracking-tight truncate w-32">{conv.name}</div>
                                        <div className="text-[10px] text-gray-500 font-bold uppercase">{new Date(conv.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                    </div>
                                    <div className="text-[10px] text-gray-400 truncate w-40 italic">{conv.lastMessage}</div>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center p-12 text-center opacity-30">
                            <MessageSquare className="w-12 h-12 mb-4" />
                            <p className="text-[10px] font-black uppercase tracking-widest">Inbox is Empty</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Main: Chat View */}
            <div className="flex-grow flex flex-col bg-[#1e293b]/10">
                {selectedUser ? (
                    <div className="h-full p-6">
                        <ChatBox 
                            socket={socket} 
                            currentUser={user} 
                            receiverId={selectedUser.userId} 
                            receiverName={selectedUser.name} 
                        />
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center opacity-40">
                        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <MessageSquare className="w-10 h-10 text-cyan-400" />
                        </div>
                        <h3 className="text-xl font-black text-white uppercase tracking-widest mb-2">Select a Conversation</h3>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-[0.2em]">Select a user from the sidebar to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminChatPanel;
