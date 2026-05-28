import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { LogIn, UserPlus, KeyRound, Mail, User, ShieldCheck } from 'lucide-react';

const AuthPage = () => {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, redirect
  useEffect(() => {
    if (user) {
      navigate(redirect);
    }
  }, [user, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (isLogin) {
        const res = await login(email, password);
        if (!res.success) {
          setError(res.message);
        }
      } else {
        const res = await register(name, email, password, role);
        if (!res.success) {
          setError(res.message);
        }
      }
    } catch (err) {
      setError('An unexpected validation error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-charcoal relative flex items-center justify-center py-20 px-6 overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1920&q=80"
          alt="Luxury Backdrop"
          className="w-full h-full object-cover filter brightness-[0.2]"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-luxury-charcoal via-transparent to-black/35"></div>
      </div>

      {/* Main Auth Form Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full max-w-md glass-panel p-8 md:p-10 rounded-sm shadow-2xl shadow-black/80"
      >
        {/* Tab Headers */}
        <div className="flex border-b border-white/10 mb-8 relative justify-around">
          <button
            onClick={() => {
              setIsLogin(true);
              setError(null);
            }}
            className={`flex-1 pb-4 text-xs font-semibold tracking-widest uppercase text-center transition-colors ${
              isLogin ? 'text-luxury-gold' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setError(null);
            }}
            className={`flex-1 pb-4 text-xs font-semibold tracking-widest uppercase text-center transition-colors ${
              !isLogin ? 'text-luxury-gold' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Create Account
          </button>

          {/* Underline bar indicator */}
          <motion.div
            layoutId="activeTabIndicator"
            className="absolute bottom-0 h-0.5 bg-luxury-gold w-1/2"
            style={{ left: isLogin ? '0%' : '50%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>

        {error && (
          <div className="p-3 bg-red-950/15 border border-red-500/20 text-red-400 text-xs rounded-sm mb-6 text-center tracking-wide">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Name Field (Only on Register) */}
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="w-full bg-zinc-950 border border-white/10 rounded-sm py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-luxury-gold transition-colors"
                />
                <User size={14} className="absolute left-3 top-3.5 text-zinc-600" />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="space-y-1.5">
            <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@aurelia.com"
                className="w-full bg-zinc-950 border border-white/10 rounded-sm py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-luxury-gold transition-colors"
              />
              <Mail size={14} className="absolute left-3 top-3.5 text-zinc-600" />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zinc-950 border border-white/10 rounded-sm py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-luxury-gold transition-colors"
              />
              <KeyRound size={14} className="absolute left-3 top-3.5 text-zinc-600" />
            </div>
          </div>

          {/* Role Choice Selection (Only on Register for testing convenience) */}
          {!isLogin && (
            <div className="space-y-2">
              <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Account Tier</label>
              <div className="grid grid-cols-2 gap-4">
                <label className={`border rounded-sm py-2.5 px-3 flex items-center justify-between cursor-pointer transition-colors ${
                  role === 'user'
                    ? 'border-luxury-gold bg-luxury-gold/5 text-white'
                    : 'border-white/10 bg-zinc-950/40 text-zinc-500 hover:border-white/20'
                }`}>
                  <input
                    type="radio"
                    name="role"
                    value="user"
                    checked={role === 'user'}
                    onChange={() => setRole('user')}
                    className="hidden"
                  />
                  <span className="text-xs font-manrope">Guest Account</span>
                  {role === 'user' && <ShieldCheck size={14} className="text-luxury-gold" />}
                </label>
                <label className={`border rounded-sm py-2.5 px-3 flex items-center justify-between cursor-pointer transition-colors ${
                  role === 'admin'
                    ? 'border-luxury-gold bg-luxury-gold/5 text-white'
                    : 'border-white/10 bg-zinc-950/40 text-zinc-500 hover:border-white/20'
                }`}>
                  <input
                    type="radio"
                    name="role"
                    value="admin"
                    checked={role === 'admin'}
                    onChange={() => setRole('admin')}
                    className="hidden"
                  />
                  <span className="text-xs font-manrope">Admin Concierge</span>
                  {role === 'admin' && <ShieldCheck size={14} className="text-luxury-gold" />}
                </label>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gold-gradient text-black font-semibold text-xs tracking-widest uppercase py-3.5 rounded-sm hover:brightness-95 transition-all duration-300 flex justify-center items-center gap-2 mt-2"
          >
            {isLogin ? <LogIn size={14} /> : <UserPlus size={14} />}
            {submitting ? 'Authenticating...' : isLogin ? 'Access Reservation' : 'Register Account'}
          </button>

        </form>
      </motion.div>
    </div>
  );
};

export default AuthPage;
