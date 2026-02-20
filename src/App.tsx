import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Cart from './pages/Cart';
import Login from './pages/Login';
import TestLab from './pages/TestLab';

export default function App() {
  return (
    <CartProvider>
      <Router>
        <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/test-lab" element={<TestLab />} />
            </Routes>
          </main>
          <footer className="bg-white border-t border-zinc-200 py-12 mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="col-span-2">
                  <div className="flex items-center gap-2 text-xl font-bold text-zinc-900 mb-4">
                    <span className="bg-zinc-900 text-white p-1 rounded">TS</span>
                    TechShop
                  </div>
                  <p className="text-zinc-500 max-w-xs">
                    The ultimate playground for testing web debugging tools. 
                    Inspect, modify, and analyze HTTP traffic in a safe environment.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold mb-4">Platform</h4>
                  <ul className="space-y-2 text-sm text-zinc-600">
                    <li><a href="#" className="hover:text-zinc-900">API Documentation</a></li>
                    <li><a href="#" className="hover:text-zinc-900">Fiddler Scenarios</a></li>
                    <li><a href="#" className="hover:text-zinc-900">Security Lab</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-4">Support</h4>
                  <ul className="space-y-2 text-sm text-zinc-600">
                    <li><a href="#" className="hover:text-zinc-900">Help Center</a></li>
                    <li><a href="#" className="hover:text-zinc-900">Contact Us</a></li>
                    <li><a href="#" className="hover:text-zinc-900">Status</a></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-zinc-100 mt-12 pt-8 text-center text-xs text-zinc-400 font-bold uppercase tracking-widest">
                © 2026 TechShop - Built for Fiddler Testing
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </CartProvider>
  );
}
