import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User as UserIcon, LogOut, LayoutDashboard, Shield } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        scrolled
          ? 'py-4 glass-navbar bg-luxury-charcoal/80 shadow-lg shadow-black/30'
          : 'py-6 bg-transparent border-b border-white/0'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex flex-col items-center group">
          <span className="font-manrope text-2xl font-light tracking-[0.25em] text-white group-hover:text-luxury-gold transition-colors duration-300">
            AURELIA
          </span>
          <span className="text-[7px] tracking-[0.5em] text-luxury-champagne mt-0.5 uppercase">
            Hotels & Resorts
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-8">
          <Link
            to="/"
            className={`font-manrope text-xs tracking-widest uppercase transition-colors duration-300 hover:text-luxury-gold ${
              isActive('/') ? 'text-luxury-gold font-medium' : 'text-zinc-300'
            }`}
          >
            Home
          </Link>
          <Link
            to="/hotels"
            className={`font-manrope text-xs tracking-widest uppercase transition-colors duration-300 hover:text-luxury-gold ${
              isActive('/hotels') ? 'text-luxury-gold font-medium' : 'text-zinc-300'
            }`}
          >
            Destinations
          </Link>
          
          {user && (
            <Link
              to="/dashboard"
              className={`font-manrope text-xs tracking-widest uppercase transition-colors duration-300 hover:text-luxury-gold flex items-center gap-1 ${
                isActive('/dashboard') ? 'text-luxury-gold font-medium' : 'text-zinc-300'
              }`}
            >
              <LayoutDashboard size={14} /> My Space
            </Link>
          )}

          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              className={`font-manrope text-xs tracking-widest uppercase transition-colors duration-300 text-luxury-champagne hover:text-luxury-gold flex items-center gap-1 border border-luxury-champagne/30 px-2.5 py-1 rounded-sm bg-luxury-champagne/5 ${
                isActive('/admin') ? 'border-luxury-gold text-luxury-gold bg-luxury-gold/5' : ''
              }`}
            >
              <Shield size={13} /> Admin Panel
            </Link>
          )}
        </div>

        {/* Action Button (Desktop) */}
        <div className="hidden md:flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-4">
              <span className="text-xs font-manrope text-zinc-400 tracking-wide">
                Welcome, <span className="text-white font-medium">{user.name}</span>
              </span>
              <button
                onClick={handleLogout}
                className="text-zinc-400 hover:text-luxury-gold transition-colors duration-300"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="relative px-6 py-2.5 overflow-hidden group border border-luxury-champagne/40 rounded-sm hover:border-luxury-gold transition-colors duration-300"
            >
              <span className="absolute inset-0 bg-gold-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
              <span className="relative font-manrope text-xs font-medium tracking-widest uppercase text-white group-hover:text-black transition-colors duration-300">
                Reserve Now
              </span>
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-white hover:text-luxury-gold transition-colors duration-300"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-luxury-charcoal/95 border-b border-white/10"
          >
            <div className="flex flex-col px-6 py-6 space-y-6">
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className={`font-manrope text-xs tracking-widest uppercase hover:text-luxury-gold ${
                  isActive('/') ? 'text-luxury-gold' : 'text-zinc-300'
                }`}
              >
                Home
              </Link>
              <Link
                to="/hotels"
                onClick={() => setIsOpen(false)}
                className={`font-manrope text-xs tracking-widest uppercase hover:text-luxury-gold ${
                  isActive('/hotels') ? 'text-luxury-gold' : 'text-zinc-300'
                }`}
              >
                Destinations
              </Link>

              {user && (
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className={`font-manrope text-xs tracking-widest uppercase hover:text-luxury-gold flex items-center gap-2 ${
                    isActive('/dashboard') ? 'text-luxury-gold' : 'text-zinc-300'
                  }`}
                >
                  <LayoutDashboard size={14} /> My Space
                </Link>
              )}

              {user && user.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setIsOpen(false)}
                  className={`font-manrope text-xs tracking-widest uppercase hover:text-luxury-gold flex items-center gap-2 text-luxury-champagne ${
                    isActive('/admin') ? 'text-luxury-gold' : ''
                  }`}
                >
                  <Shield size={14} /> Admin Panel
                </Link>
              )}

              <div className="border-t border-zinc-800 pt-6 flex flex-col space-y-4">
                {user ? (
                  <>
                    <span className="text-xs font-manrope text-zinc-400">
                      Signed in as: <span className="text-white font-medium">{user.name}</span>
                    </span>
                    <button
                      onClick={handleLogout}
                      className="w-full py-2.5 border border-red-500/30 text-red-400 font-manrope text-xs font-medium tracking-widest uppercase rounded-sm bg-red-950/10 hover:bg-red-950/20 transition-colors duration-300 flex justify-center items-center gap-2"
                    >
                      <LogOut size={14} /> Log Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2.5 bg-gold-gradient text-black font-manrope text-xs font-semibold tracking-widest uppercase text-center rounded-sm hover:brightness-95 transition-all duration-300"
                  >
                    Reserve Now
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
