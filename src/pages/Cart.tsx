import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Cart() {
  const { items, removeFromCart, clearCart } = useCart();
  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="bg-zinc-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
          <ShoppingBag size={40} className="text-zinc-300" />
        </div>
        <h2 className="text-2xl font-bold text-zinc-900 mb-2">Your cart is empty</h2>
        <p className="text-zinc-600 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/" className="inline-flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-zinc-800 transition-colors">
          Start Shopping <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-zinc-900 mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <motion.div 
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-4 bg-white p-4 rounded-xl border border-zinc-200"
            >
              <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg" referrerPolicy="no-referrer" />
              <div className="flex-1">
                <h3 className="font-bold text-zinc-900">{item.name}</h3>
                <p className="text-sm text-zinc-500">{item.category}</p>
                <p className="text-sm font-bold mt-1">${item.price.toFixed(2)} x {item.quantity}</p>
              </div>
              <button 
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl border border-zinc-200 sticky top-24">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span className="text-emerald-600 font-bold">Free</span>
              </div>
              <div className="border-t border-zinc-100 pt-2 mt-2 flex justify-between text-lg font-bold text-zinc-900">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
            <button 
              onClick={() => {
                alert('Order placed! (Simulated)');
                clearCart();
              }}
              className="w-full bg-zinc-900 text-white py-3 rounded-lg font-bold hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
            >
              Checkout <ArrowRight size={18} />
            </button>
            <p className="text-xs text-zinc-400 mt-4 text-center">
              This will trigger a POST request to /api/orders
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
