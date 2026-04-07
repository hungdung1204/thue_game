import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Clock, Zap } from 'lucide-react';

const ProductCard = ({ product }) => {
  return (
    <div className="group relative bg-[#1e293b]/40 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden hover:border-cyan-400/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(34,211,238,0.15)] flex flex-col h-full">
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={product.image ? `${import.meta.env.VITE_IMAGE_URL}${product.image}` : `https://via.placeholder.com/400x225?text=${product.category?.name || 'Game'}`}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-xs font-bold text-cyan-400">
          {product.category?.name}
        </div>
      </div>

      <div className="p-5 flex-grow">
        <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-cyan-400 transition-colors">
          {product.title}
        </h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {product.description || 'No description available for this premium account.'}
        </p>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <Shield className="w-4 h-4 text-green-400" />
            <span>Verified</span>
          </div>
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <Clock className="w-4 h-4 text-yellow-400" />
            <span>Instant</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-2xl font-bold text-white">${product.pricePerHour}</span>
            <span className="text-gray-500 text-xs ml-1">/hr</span>
          </div>
          <Link
            to={`/products/${product._id}`}
            className="px-4 py-2 rounded-lg bg-white/5 hover:bg-cyan-500 hover:text-white border border-white/10 transition-all font-bold group-hover:translate-x-1"
          >
            Rent Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
