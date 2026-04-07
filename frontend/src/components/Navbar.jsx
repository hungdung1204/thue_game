import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, User, Menu, X, LayoutDashboard, ShoppingCart, Ticket } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0f172a]/80 backdrop-blur-lg border-b border-white/10 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              GAME RENT
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <Link to="/" className="px-3 py-2 rounded-md font-medium hover:text-cyan-400 transition-colors">Home</Link>
              <Link to="/products" className="px-3 py-2 rounded-md font-medium hover:text-cyan-400 transition-colors">Shop</Link>
              <Link to="/contact" className="px-3 py-2 rounded-md font-medium hover:text-cyan-400 transition-colors">Contact</Link>
              
              {user && (
                <Link to="/spin" className="px-3 py-2 flex items-center space-x-2 rounded-md font-bold text-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/10 transition-colors relative group">
                  <Ticket className="w-4 h-4" />
                  <span>Vòng Quay</span>
                  {user.spinTickets > 0 && (
                    <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-black animate-bounce shadow-lg shadow-red-500/50">
                      {user.spinTickets}
                    </span>
                  )}
                </Link>
              )}
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center space-x-1 px-3 py-2 rounded-md bg-white/5 hover:bg-white/10 border border-white/10">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <div className="flex items-center space-x-2 text-sm font-medium border-l border-white/10 pl-4">
                  <User className="w-4 h-4 text-cyan-400" />
                  <span>{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-2 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="px-3 py-2 rounded-md font-medium hover:text-cyan-400">Login</Link>
                <Link
                  to="/register"
                  className="px-6 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 font-bold hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] transition-all"
                >
                  Join Now
                </Link>
              </div>
            )}
          </div>
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-[#0f172a] border-b border-white/10 px-2 pt-2 pb-3 space-y-1">
          <Link to="/" className="block px-3 py-2 rounded-md hover:bg-white/5">Home</Link>
          <Link to="/products" className="block px-3 py-2 rounded-md hover:bg-white/5">Shop</Link>
          {user && (
            <Link to="/spin" className="px-3 py-2 rounded-md text-yellow-500 hover:bg-yellow-500/10 font-bold flex items-center justify-between">
              <span>Vòng Quay May Mắn</span>
              {user.spinTickets > 0 && <span className="bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-black">{user.spinTickets}</span>}
            </Link>
          )}
          {user ? (
            <>
              <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="block px-3 py-2 rounded-md hover:bg-white/5">Dashboard</Link>
              <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-md text-red-400">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block px-3 py-2 rounded-md hover:bg-white/5">Login</Link>
              <Link to="/register" className="block px-3 py-2 rounded-md bg-cyan-600">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
