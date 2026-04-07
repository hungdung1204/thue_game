import React, { useEffect, useState, useContext } from 'react';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import { 
  Users, Package, ShoppingCart, DollarSign, Plus, Edit, Trash2, 
  CheckCircle, Clock, AlertCircle, Search, Filter, X, Upload, Save, ChevronDown, MessageSquare
} from 'lucide-react';
import AdminChatPanel from '../components/Chat/AdminChatPanel';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [modalTarget, setModalTarget] = useState('product'); // 'product', 'category', 'user'
  const [formData, setFormData] = useState({});
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'products') {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories')
        ]);
        setProducts(prodRes.data);
        setCategories(catRes.data);
      } else if (activeTab === 'users') {
        const { data } = await api.get('/users');
        setUsers(data);
      } else if (activeTab === 'categories') {
        const { data } = await api.get('/categories');
        setCategories(data);
      } else if (activeTab === 'orders') {
        const { data } = await api.get('/orders');
        setOrders(data);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileFormData = new FormData();
    fileFormData.append('image', file);
    setUploading(true);

    try {
      const { data } = await api.post('/upload', fileFormData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData({ ...formData, image: data.url });
    } catch (error) {
      alert('Upload failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  const openModal = (target, mode, data = {}) => {
    setModalTarget(target);
    setModalMode(mode);
    setFormData(data);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let endpoint = '';
      if (modalTarget === 'product') endpoint = '/products';
      else if (modalTarget === 'category') endpoint = '/categories';
      else if (modalTarget === 'user') endpoint = `/users/${formData._id}/role`;

      if (modalMode === 'create') {
        await api.post(endpoint, formData);
      } else {
        const putUrl = modalTarget === 'user' ? endpoint : `${endpoint}/${formData._id}`;
        await api.put(putUrl, formData);
      }
      
      closeModal();
      fetchAdminData();
    } catch (error) {
      alert('Action failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (target, id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      let endpoint = '';
      if (target === 'product') endpoint = `/products/${id}`;
      else if (target === 'category') endpoint = `/categories/${id}`;
      else if (target === 'user') endpoint = `/users/${id}`;

      await api.delete(endpoint);
      fetchAdminData();
    } catch (error) {
      alert('Delete failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleStopOrder = async (orderId) => {
    if (!window.confirm('Bạn có chắc chắn muốn dừng thuê tài khoản này không?')) return;
    try {
      await api.put(`/orders/${orderId}/stop`);
      fetchAdminData(); // Refresh both orders and products
    } catch (error) {
      alert('Stop order failed: ' + (error.response?.data?.message || error.message));
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center py-40">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-3xl font-bold">Access Denied</h1>
        <p className="text-gray-400">You must be an administrator to view this page.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Admin <span className="text-cyan-400">Dashboard</span></h1>
          <p className="text-gray-400">Total management control over the Game Account Rental system.</p>
        </div>
        <div className="flex items-center space-x-3">
          {activeTab === 'products' && (
            <button 
              onClick={() => openModal('product', 'create', { status: 'available' })}
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold flex items-center shadow-lg shadow-cyan-500/20 transition-all"
            >
              <Plus className="w-5 h-5 mr-1" /> Add Account
            </button>
          )}
          {activeTab === 'categories' && (
            <button 
              onClick={() => openModal('category', 'create')}
              className="px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold flex items-center shadow-lg shadow-purple-500/20 transition-all"
            >
              <Plus className="w-5 h-5 mr-1" /> Add Category
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 w-fit mb-4"><Users className="w-5 h-5" /></div>
          <div className="text-3xl font-bold text-white mb-1">{users.length || 0}</div>
          <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Total Users</div>
        </div>
        <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6">
          <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400 w-fit mb-4"><Package className="w-5 h-5" /></div>
          <div className="text-3xl font-bold text-white mb-1">{products.length || 0}</div>
          <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Accounts</div>
        </div>
        <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6">
          <div className="p-2.5 rounded-lg bg-yellow-500/10 text-yellow-400 w-fit mb-4"><ShoppingCart className="w-5 h-5" /></div>
          <div className="text-3xl font-bold text-white mb-1">{orders.length || 0}</div>
          <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Orders</div>
        </div>
        <div className="bg-[#1e293b]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6">
          <div className="p-2.5 rounded-lg bg-green-500/10 text-green-400 w-fit mb-4"><DollarSign className="w-5 h-5" /></div>
          <div className="text-3xl font-bold text-white mb-1">${orders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0)}</div>
          <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Revenue</div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-[#1e293b]/20 backdrop-blur-md rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
        {/* Tabs Navigation */}
        <div className="flex items-center space-x-6 px-8 pt-6 border-b border-white/5 overflow-x-auto">
          {['products', 'categories', 'users', 'orders'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-xs font-bold tracking-widest uppercase transition-all whitespace-nowrap ${activeTab === tab ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-gray-500 hover:text-white'}`}
            >
              {tab}
            </button>
          ))}
          <button 
            onClick={() => setActiveTab('chat')}
            className={`pb-4 text-xs font-bold tracking-widest uppercase transition-all whitespace-nowrap ${activeTab === 'chat' ? 'text-pink-400 border-b-2 border-pink-400' : 'text-gray-500 hover:text-white'}`}
          >
            Chat Support
          </button>
        </div>

        <div className="p-8">
          {/* Table Controls */}
          <div className="flex flex-col md:flex-row justify-between mb-8 gap-4">
            {activeTab !== 'chat' && (
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                  type="text" 
                  placeholder={`Search ${activeTab}...`}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan-400 transition-all"
                />
              </div>
            )}
          </div>

          {/* Dynamic Table Content */}
          <div className="overflow-x-auto min-h-[400px]">
            {loading ? (
              <div className="py-20 text-center text-gray-500 animate-pulse font-black uppercase tracking-widest text-sm">Synchronizing Admin Brain...</div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] border-b border-white/5">
                    {activeTab === 'products' && (
                      <>
                        <th className="pb-4 px-4 font-black text-cyan-400/80">Account Details</th>
                        <th className="pb-4 px-4 font-black">Category</th>
                        <th className="pb-4 px-4 font-black">Price ($)</th>
                        <th className="pb-4 px-4 font-black">Status</th>
                        <th className="pb-4 px-4 font-black text-right">Actions</th>
                      </>
                    )}
                    {activeTab === 'categories' && (
                      <>
                        <th className="pb-4 px-4 font-black text-purple-400/80">Category Name</th>
                        <th className="pb-4 px-4 font-black">Created At</th>
                        <th className="pb-4 px-4 font-black text-right">Actions</th>
                      </>
                    )}
                    {activeTab === 'users' && (
                      <>
                        <th className="pb-4 px-4 font-black text-green-400/80">User Information</th>
                        <th className="pb-4 px-4 font-black">Email</th>
                        <th className="pb-4 px-4 font-black">Role</th>
                        <th className="pb-4 px-4 font-black text-right">Actions</th>
                      </>
                    )}
                    {activeTab === 'orders' && (
                      <>
                        <th className="pb-4 px-4 font-black text-yellow-400/80">Order Details</th>
                        <th className="pb-4 px-4 font-black">Renter</th>
                        <th className="pb-4 px-4 font-black text-center">Time</th>
                        <th className="pb-4 px-4 font-black text-center">Amount</th>
                        <th className="pb-4 px-4 font-black">Status</th>
                        <th className="pb-4 px-4 font-black text-right">Actions</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {/* Rendering Products */}
                  {activeTab === 'products' && products.map(product => (
                    <tr key={product._id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={product.image ? `${import.meta.env.VITE_IMAGE_URL}${product.image}` : 'https://via.placeholder.com/40'} 
                            className="w-10 h-10 rounded-lg object-cover border border-white/5" 
                          />
                          <div>
                            <div className="font-bold text-white group-hover:text-cyan-400 transition-colors uppercase text-sm">{product.title}</div>
                            <div className="text-[10px] text-gray-500 font-bold">{product.rank || 'N/A Rank'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{product.game?.name || 'Uncategorized'}</td>
                      <td className="py-4 px-4 font-black text-white text-sm">${product.pricePerHour}/hr</td>
                      <td className="py-4 px-4">
                        <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded border ${product.status === 'available' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button onClick={() => openModal('product', 'edit', product)} className="p-2 rounded-lg bg-white/5 hover:bg-cyan-500/10 text-cyan-400 transition-all"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete('product', product._id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/10 text-red-500 transition-all"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* Rendering Categories */}
                  {activeTab === 'categories' && categories.map(cat => (
                    <tr key={cat._id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-4">
                        <span className="font-bold text-white uppercase text-sm tracking-widest">{cat.name}</span>
                      </td>
                      <td className="py-4 px-4 text-xs text-gray-500">{new Date(cat.createdAt).toLocaleDateString()}</td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button onClick={() => openModal('category', 'edit', cat)} className="p-2 rounded-lg bg-white/5 hover:bg-purple-500/10 text-purple-400 transition-all"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete('category', cat._id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/10 text-red-500 transition-all"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* Rendering Users */}
                  {activeTab === 'users' && users.map(u => (
                    <tr key={u._id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-4">
                        <span className="font-bold text-white uppercase text-sm">{u.name}</span>
                      </td>
                      <td className="py-4 px-4 text-xs text-gray-500">{u.email}</td>
                      <td className="py-4 px-4">
                        <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded border ${u.role === 'admin' ? 'bg-red-500/10 text-red-400 border-red-500/20' : u.role === 'seller' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button onClick={() => openModal('user', 'edit', u)} className="p-2 rounded-lg bg-white/5 hover:bg-green-500/10 text-green-400 transition-all"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete('user', u._id)} disabled={u.role === 'admin'} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/10 text-red-500 transition-all disabled:opacity-20"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* Rendering Orders */}
                  {activeTab === 'orders' && orders.map(ord => (
                    <tr key={ord._id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-bold text-white text-sm uppercase tracking-tight">{ord.productId?.title || 'Unknown Product'}</div>
                        <div className="text-[9px] text-gray-500 font-bold">ID: {ord._id.substring(0, 8)}...</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-xs font-bold text-gray-300">{ord.userId?.name || 'Deleted User'}</div>
                        <div className="text-[10px] text-gray-500">{ord.userId?.email}</div>
                      </td>
                      <td className="py-4 px-4 text-center text-xs font-black text-white">{ord.rentalTime}h</td>
                      <td className="py-4 px-4 text-center text-xs font-black text-cyan-400">${ord.totalAmount}</td>
                      <td className="py-4 px-4">
                        <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded border ${ord.status === 'success' ? 'bg-green-500/10 text-green-400 border-green-500/20' : ord.status === 'completed' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        {ord.status === 'success' && (
                          <button 
                            onClick={() => handleStopOrder(ord._id)}
                            className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all border border-red-500/20"
                          >
                            Stop Rental
                          </button>
                        )}
                        {ord.status === 'completed' && <CheckCircle className="w-5 h-5 text-gray-600 inline-block" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {activeTab === 'chat' && (
              <div className="mt-[-20px]">
                <AdminChatPanel />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Global CRUD Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={closeModal}></div>
          <div className="relative bg-[#111827] w-full max-w-xl rounded-3xl border border-white/10 shadow-2xl p-8 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white uppercase tracking-tighter">
                {modalMode === 'create' ? 'Add New' : 'Edit'} {modalTarget}
              </h2>
              <button onClick={closeModal} className="p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {modalTarget === 'product' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Title</label>
                      <input 
                        type="text" 
                        required
                        value={formData.title || ''}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400 transition-all font-medium"
                        placeholder="e.g. Diamond Rank Account"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Game Category</label>
                      <select 
                        required
                        value={formData.game || (formData.game?._id) || ''}
                        onChange={(e) => setFormData({...formData, game: e.target.value})}
                        className="w-full bg-[#1e293b] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400 transition-all appearance-none"
                      >
                        <option value="">Select Game</option>
                        {categories.map(c => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Rank</label>
                      <input 
                        type="text" 
                        required
                        value={formData.rank || ''}
                        onChange={(e) => setFormData({...formData, rank: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400 transition-all"
                        placeholder="e.g. Immortal 3"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Price ($/hr)</label>
                      <input 
                        type="number" 
                        required
                        value={formData.pricePerHour || ''}
                        onChange={(e) => setFormData({...formData, pricePerHour: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400 transition-all"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Description</label>
                    <textarea 
                      value={formData.description || ''}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400 transition-all h-24 resize-none"
                      placeholder="Account details, skins, weapons..."
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Account Image</label>
                    <div className="flex items-center space-x-4">
                      {formData.image && (
                        <img src={`${import.meta.env.VITE_IMAGE_URL}${formData.image}`} className="w-20 h-20 rounded-xl object-cover" />
                      )}
                      <label className="flex-grow border-2 border-dashed border-white/10 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                        {uploading ? (
                          <div className="animate-spin text-cyan-400"><Upload className="w-6 h-6" /></div>
                        ) : (
                          <>
                            <Upload className="w-6 h-6 text-gray-500 mb-1" />
                            <span className="text-xs text-gray-500 font-bold uppercase">Click to upload</span>
                          </>
                        )}
                        <input type="file" className="hidden" onChange={handleFileChange} />
                      </label>
                    </div>
                  </div>
                </>
              )}

              {modalTarget === 'category' && (
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Category Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400 transition-all"
                    placeholder="e.g. League of Legends"
                  />
                </div>
              )}

              {modalTarget === 'user' && (
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Update Role for: <span className="text-white italic">{formData.name}</span></label>
                  <select 
                    required
                    value={formData.role || ''}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full bg-[#1e293b] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-400 transition-all"
                  >
                    <option value="user">User</option>
                    <option value="seller">Seller</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              )}

              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={uploading}
                  className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 py-4 rounded-xl text-white font-black uppercase tracking-widest text-sm hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all flex items-center justify-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{modalMode === 'create' ? 'Confirm Addition' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
