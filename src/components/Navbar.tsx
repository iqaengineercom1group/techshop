import { Link } from 'react-router-dom';
import { ShoppingCart, User, FlaskConical, Home } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { items } = useCart();
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="bg-white border-b border-zinc-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-zinc-900">
              <span className="bg-zinc-900 text-white p-1 rounded">TS</span>
              TechShop
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-zinc-600 hover:text-zinc-900 flex items-center gap-1">
                <Home size={18} /> Home
              </Link>
              <Link to="/test-lab" className="text-zinc-600 hover:text-zinc-900 flex items-center gap-1">
                <FlaskConical size={18} /> Test Lab
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative p-2 text-zinc-600 hover:text-zinc-900">
              <ShoppingCart size={24} />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-zinc-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {itemCount}
                </span>
              )}
            </Link>
            <Link to="/login" className="p-2 text-zinc-600 hover:text-zinc-900">
              <User size={24} />
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
