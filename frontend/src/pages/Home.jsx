import React, { useEffect, useState, useCallback } from 'react';
import api from '../api/api';
import ProductCard from '../components/ProductCard';
import { 
  Gamepad2, ShieldCheck, Zap, CreditCard, ChevronRight, 
  Search, Filter, X, ArrowUpDown, DollarSign, Trophy 
} from 'lucide-react';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // States for filters
  const [filters, setFilters] = useState({
    keyword: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    rank: '',
    sortBy: ''
  });

  const [debouncedKeyword, setDebouncedKeyword] = useState('');

  // Debounce search keyword
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(filters.keyword);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters.keyword]);

  useEffect(() => {
    fetchProducts();
  }, [debouncedKeyword, filters.category, filters.minPrice, filters.maxPrice, filters.rank, filters.sortBy]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        keyword: debouncedKeyword,
        category: filters.category,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        rank: filters.rank,
        sortBy: filters.sortBy
      };
      
      const { data } = await api.get('/products', { params });
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      keyword: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      rank: '',
      sortBy: ''
    });
  };

  return (
    <div className="bg-[#0f172a] text-white min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/40 via-[#0f172a] to-slate-950 -z-10"></div>
        <div className="absolute -top-24 -left-20 w-96 h-96 bg-cyan-400/20 rounded-full blur-[120px] -z-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-8 uppercase italic">
            Rent Your Ultimate <br />
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent italic">
              Gaming Experience
            </span>
          </h1>
          
          {/* Main Search Bar */}
          <div className="max-w-3xl mx-auto mb-10 relative">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative bg-[#1e293b] border border-white/10 rounded-2xl flex items-center p-2 shadow-2xl">
                <Search className="ml-4 text-gray-500 w-6 h-6" />
                <input 
                  type="text" 
                  name="keyword"
                  value={filters.keyword}
                  onChange={handleFilterChange}
                  placeholder="Search for Valorant, LoL, Master accounts..."
                  className="w-full bg-transparent border-none focus:ring-0 py-4 px-4 text-lg font-medium placeholder-gray-500"
                />
                <button 
                  onClick={fetchProducts}
                  className="hidden md:flex bg-gradient-to-r from-cyan-500 to-purple-600 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-sm shadow-lg shadow-cyan-500/20"
                >
                  Search
                </button>
              </div>
            </div>
          </div>
          
          <p className="text-sm text-gray-500 font-bold uppercase tracking-[0.3em]">Trusted by 50,000+ Gamers Worldwide</p>
        </div>
      </section>

      {/* Filter & Listing Section */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Dynamic Filter Bar */}
        <div className="bg-[#1e293b]/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-12 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-center gap-6">
            {/* Category Dropdown */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Game Category</label>
              <div className="relative">
                <Gamepad2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-500" />
                <select 
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                  className="w-full bg-[#0f172a] border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm font-bold appearance-none transition-all focus:border-cyan-500 outline-none"
                >
                  <option value="">All Games</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Price Range */}
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Price Range ($/hr)</label>
              <div className="flex items-center space-x-3">
                <div className="relative flex-1">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-green-500" />
                  <input 
                    type="number" 
                    name="minPrice"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                    className="w-full bg-[#0f172a] border border-white/5 rounded-xl py-3 pl-9 pr-3 text-sm font-bold focus:border-green-500 outline-none transition-all"
                  />
                </div>
                <div className="text-gray-600 font-black">-</div>
                <div className="relative flex-1">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-green-500" />
                  <input 
                    type="number" 
                    name="maxPrice"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    className="w-full bg-[#0f172a] border border-white/5 rounded-xl py-3 pl-9 pr-3 text-sm font-bold focus:border-green-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Rank Input */}
            <div className="flex-1 min-w-[180px]">
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Account Rank</label>
              <div className="relative">
                <Trophy className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-yellow-500" />
                <input 
                  type="text" 
                  name="rank"
                  placeholder="e.g. Diamond"
                  value={filters.rank}
                  onChange={handleFilterChange}
                  className="w-full bg-[#0f172a] border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm font-bold focus:border-yellow-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Sort Dropdown */}
            <div className="flex-none min-w-[180px]">
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Sort By</label>
              <div className="relative">
                <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-500" />
                <select 
                  name="sortBy"
                  value={filters.sortBy}
                  onChange={handleFilterChange}
                  className="w-full bg-[#0f172a] border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm font-bold appearance-none focus:border-purple-500 outline-none transition-all"
                >
                  <option value="">Latest Release</option>
                  <option value="priceLow">Price: Low to High</option>
                  <option value="priceHigh">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Reset Button */}
            <div className="flex-none self-end pb-1">
              <button 
                onClick={resetFilters}
                className="p-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all border border-red-500/20"
                title="Reset Filters"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-black uppercase tracking-widest">
            {loading ? 'Scanning Universe...' : <>{products.length} <span className="text-cyan-400">Available Accounts</span></>}
          </h2>
          <div className="h-0.5 flex-grow mx-8 bg-gradient-to-r from-cyan-500/20 to-transparent"></div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
              <div key={n} className="h-[430px] rounded-3xl bg-white/5 animate-pulse border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1/2 bg-white/5"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.length > 0 ? (
              products.map(product => (
                <ProductCard key={product._id} product={product} />
              ))
            ) : (
              <div className="col-span-full py-32 text-center rounded-[40px] border-2 border-dashed border-white/5 bg-white/[0.02]">
                <div className="w-24 h-24 bg-cyan-500/5 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-10 h-10 text-cyan-400 opacity-20" />
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">No accounts detected</h3>
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Try adjusting your coordinates (filters)</p>
                <button 
                  onClick={resetFilters}
                  className="mt-8 px-8 py-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-cyan-500/20 transition-all"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
