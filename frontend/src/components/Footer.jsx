import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, Instagram, Facebook, Twitter, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail('');
      setTimeout(() => setSubmitted(false), 5000);
    }
  };

  return (
    <footer className="bg-luxury-charcoal border-t border-white/5 pt-20 pb-8 text-zinc-400">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        
        {/* Info Column */}
        <div className="space-y-6">
          <Link to="/" className="flex flex-col group">
            <span className="font-manrope text-xl font-light tracking-[0.25em] text-white">
              AURELIA
            </span>
            <span className="text-[6px] tracking-[0.5em] text-luxury-champagne mt-0.5 uppercase">
              Hotels & Resorts
            </span>
          </Link>
          <p className="text-xs leading-relaxed text-zinc-500 font-light">
            Aurelia is a private luxury resort network crafted for guests seeking the pinnacle of cinematic beauty, timeless design, and exquisite service across global skylines and private coasts.
          </p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-luxury-gold transition-colors duration-300"><Instagram size={16} /></a>
            <a href="#" className="hover:text-luxury-gold transition-colors duration-300"><Facebook size={16} /></a>
            <a href="#" className="hover:text-luxury-gold transition-colors duration-300"><Twitter size={16} /></a>
          </div>
        </div>

        {/* Quick Links Column */}
        <div className="space-y-4">
          <h4 className="font-manrope text-xs tracking-widest text-white uppercase font-semibold">
            Destinations
          </h4>
          <ul className="space-y-2 text-xs font-light">
            <li><Link to="/hotels?city=Maldives" className="hover:text-luxury-gold transition-colors duration-300">The Maldives Archipelago</Link></li>
            <li><Link to="/hotels?city=Paris" className="hover:text-luxury-gold transition-colors duration-300">Parisian Skyline Resumes</Link></li>
            <li><Link to="/hotels?city=Tokyo" className="hover:text-luxury-gold transition-colors duration-300">Tokyo Neo-Sleek Towers</Link></li>
            <li><Link to="/hotels?city=Swiss Alps" className="hover:text-luxury-gold transition-colors duration-300">Swiss Alpine Chalets</Link></li>
          </ul>
        </div>

        {/* Support Column */}
        <div className="space-y-4">
          <h4 className="font-manrope text-xs tracking-widest text-white uppercase font-semibold">
            Concierge Services
          </h4>
          <ul className="space-y-3 text-xs font-light">
            <li className="flex items-center gap-2">
              <Phone size={12} className="text-luxury-champagne" />
              <span>+1 (800) 990-AURELIA</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={12} className="text-luxury-champagne mt-0.5" />
              <span className="leading-relaxed">750 Fifth Avenue, Suite 104,<br />New York, NY 10019</span>
            </li>
          </ul>
        </div>

        {/* Newsletter Column */}
        <div className="space-y-4">
          <h4 className="font-manrope text-xs tracking-widest text-white uppercase font-semibold">
            Aurelia Elite Journal
          </h4>
          <p className="text-xs text-zinc-500 leading-relaxed font-light">
            Subscribe to receive priority booking codes, private villa releases, and curated travel chronicles.
          </p>
          <form onSubmit={handleSubmit} className="relative mt-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              required
              className="w-full bg-zinc-950 border border-white/10 rounded-sm px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-luxury-gold transition-colors duration-300"
            />
            <button
              type="submit"
              className="absolute right-2 top-2 text-luxury-champagne hover:text-luxury-gold transition-colors duration-300"
            >
              <ArrowRight size={18} />
            </button>
          </form>
          {submitted && (
            <p className="text-[10px] text-luxury-gold tracking-wider animate-pulse">
              Welcome to the Aurelia Circle. Check your inbox soon.
            </p>
          )}
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] tracking-widest uppercase font-light text-zinc-600">
        <span>© {new Date().getFullYear()} Aurelia Corporation. All rights reserved.</span>
        <div className="flex space-x-6 mt-4 md:mt-0">
          <a href="#" className="hover:text-zinc-400 transition-colors duration-300">Privacy Policy</a>
          <a href="#" className="hover:text-zinc-400 transition-colors duration-300">Terms of Use</a>
          <a href="#" className="hover:text-zinc-400 transition-colors duration-300">Contact Concierge</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
