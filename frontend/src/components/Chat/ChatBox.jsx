import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Loader2 } from 'lucide-react';
import api from '../../api/api';

const ChatBox = ({ socket, currentUser, receiverId, receiverName }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (receiverId) {
      fetchMessages();
    }
  }, [receiverId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (socket) {
      socket.on('receiveMessage', (message) => {
        console.log('Real-time message received:', message);
        if (message.senderId === receiverId || message.receiverId === receiverId) {
          setMessages((prev) => [...prev, message]);
        }
      });

      return () => {
        socket.off('receiveMessage');
      };
    }
  }, [socket, receiverId]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/messages/${receiverId}`);
      setMessages(data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    const messageData = {
      senderId: currentUser._id,
      receiverId: receiverId,
      content: newMessage,
    };

    console.log('Emitting sendMessage:', messageData);
    socket.emit('sendMessage', messageData);
    
    setNewMessage('');
  };

  // Synchronize with 'messageSent' event to confirm message was saved
  useEffect(() => {
    if (socket) {
      socket.on('messageSent', (message) => {
        console.log('Message confirmed by server:', message);
        if (message.receiverId === receiverId) {
          // Check if message is already in list (to avoid duplicates if we did optimistic update)
          setMessages((prev) => {
            if (prev.find(m => m._id === message._id)) return prev;
            return [...prev, message];
          });
        }
      });
      return () => socket.off('messageSent');
    }
  }, [socket, receiverId]);

  return (
    <div className="flex flex-col h-full bg-[#0f172a] rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
      {/* Header */}
      <div className="p-4 bg-white/5 border-b border-white/5 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center text-white">
          <User size={20} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-tight">{receiverName || 'Chat'}</h3>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Online</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-grow overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
          </div>
        ) : messages.length > 0 ? (
          messages.map((msg, index) => (
            <div
              key={msg._id || index}
              className={`flex ${msg.senderId === currentUser._id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  msg.senderId === currentUser._id
                    ? 'bg-gradient-to-tr from-cyan-600 to-cyan-500 text-white rounded-tr-none shadow-lg shadow-cyan-900/20'
                    : 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5'
                }`}
              >
                <div className="break-words font-medium">{msg.content}</div>
                <div className={`text-[9px] mt-1 opacity-50 font-bold ${msg.senderId === currentUser._id ? 'text-right' : 'text-left'}`}>
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-600">
            <User size={48} className="mb-4 opacity-10" />
            <p className="text-xs font-black uppercase tracking-widest">No messages yet</p>
            <p className="text-[10px] uppercase tracking-tighter mt-1 opacity-50">Say hello to start the conversation!</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 bg-white/5 border-t border-white/10">
        <div className="relative flex items-center">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="w-full bg-[#1e293b] border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-cyan-400 transition-all font-medium"
          />
          <button
            type="submit"
            className="absolute right-2 p-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-all shadow-lg shadow-cyan-500/20"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatBox;
