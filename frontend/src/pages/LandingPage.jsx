import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Search, MapPin, Users, Award, ChevronDown, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

const featuredDestinations = [
  {
    title: 'The Maldives Archipelago',
    desc: 'Private water villas built over sapphire lagoons, offering unparalleled coral reef access.',
    image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
    city: 'Maldives'
  },
  {
    title: 'Parisian Skyline Resumes',
    desc: 'Bespoke suites featuring historic balconies overlooking the Eiffel Tower and Seine river.',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    city: 'Paris'
  },
  {
    title: 'Tokyo Neo-Sleek Towers',
    desc: 'Architectural heights framing Mount Fuji, integrating zen gardens and high-tech lounges.',
    image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
    city: 'Tokyo'
  }
];

const stats = [
  { label: 'Private Estates', value: '42' },
  { label: 'Michelin Stars Combined', value: '14' },
  { label: 'Guest Retention Rate', value: '98.6%' },
  { label: 'Years of Heritage', value: '25' }
];

const offers = [
  {
    title: 'The Presidential Sanctuary Package',
    description: 'Book 5 nights in a Presidential Suite and receive complimentary airport helicopter transfer, private chef dining, and butler services.',
    price: '$4,800 / night',
    tag: 'LIMITED RELEASE',
    bg: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'The Alpine Serenity Retreat',
    description: 'Unwind at our Swiss spa peaks. Includes all-inclusive ski passes, private lift cabins, and sunset hot springs therapy.',
    price: '$2,200 / night',
    tag: 'SEASONAL ESCAPE',
    bg: 'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1200&q=80'
  }
];

const testimonials = [
  {
    quote: "Aurelia redefined my expectation of luxury travel. The attention to detail, privacy, and curated concierge felt as if the entire estate was synchronized with my schedule.",
    author: "Elena Rostova",
    title: "Global Art Director"
  },
  {
    quote: "The Maldives lagoon villa felt completely isolated from the outer world, yet the high-speed connectivity and luxury room controls were state of the art.",
    author: "James Sterling",
    title: "Venture Partner"
  }
];

const faqs = [
  {
    q: "How does the Aurelia Butler Service work?",
    a: "Every suite booking includes a dedicated Certified Butler available 24/7. They coordinate dining, transport, unpacking, private tour itineraries, and event booking on your behalf."
  },
  {
    q: "Can I cancel or reschedule my reservation?",
    a: "Aurelia offers flexible cancellations up to 72 hours prior to scheduled check-in for Aurelia Circle members. Rescheduling policies depend on specific promotional packages."
  },
  {
    q: "Are helicopter transfers included automatically?",
    a: "Complimentary private helicopter charters are included for Presidential and Royal Suite reservations at select island and mountain resorts. For standard rooms, concierge booking is available."
  }
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [activeFaq, setActiveFaq] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    let query = `/hotels`;
    if (city) {
      query += `?city=${encodeURIComponent(city)}`;
    }
    navigate(query);
  };

  return (
    <div className="min-h-screen bg-luxury-charcoal">
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1920&q=80"
            alt="Luxury Room Interior"
            className="w-full h-full object-cover scale-105 filter brightness-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-luxury-charcoal via-transparent to-black/40"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center max-w-4xl mx-auto px-6 mt-16 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="space-y-4"
          >
            <span className="font-manrope text-xs font-semibold tracking-[0.4em] text-luxury-champagne uppercase">
              Welcome to the Epoch of Escape
            </span>
            <h1 className="font-serif text-5xl md:text-7xl font-extralight tracking-wide text-white leading-tight">
              Where Luxury Meets <br />
              <span className="font-serif italic text-luxury-gold">The Horizon</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1.2 }}
            className="text-sm md:text-base font-light text-zinc-300 max-w-xl mx-auto leading-relaxed font-manrope"
          >
            Explore our curated selection of private villa escapes, city sanctuaries, and coastal estates built for those who seek the extraordinary.
          </motion.p>

          {/* Search Form Widget */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="glass-panel p-4 md:p-6 rounded-sm w-full grid grid-cols-1 md:grid-cols-4 gap-4 items-center shadow-2xl shadow-black/50"
          >
            {/* Destination input */}
            <div className="flex items-center space-x-3 text-left border-r border-white/10 pr-2">
              <MapPin className="text-luxury-champagne" size={20} />
              <div className="flex-1">
                <label className="block text-[10px] tracking-widest text-zinc-500 uppercase font-semibold">Location</label>
                <input
                  type="text"
                  placeholder="Where to?"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-transparent border-none outline-none text-white text-xs w-full mt-1 placeholder-zinc-500 font-light"
                />
              </div>
            </div>

            {/* Checkin date input */}
            <div className="flex items-center space-x-3 text-left border-r border-white/10 pr-2">
              <Calendar className="text-luxury-champagne" size={20} />
              <div className="flex-1">
                <label className="block text-[10px] tracking-widest text-zinc-500 uppercase font-semibold">Dates</label>
                <span className="block text-xs font-light text-zinc-400 mt-1">Flexible Dates</span>
              </div>
            </div>

            {/* Guests input */}
            <div className="flex items-center space-x-3 text-left border-r border-white/10 pr-2">
              <Users className="text-luxury-champagne" size={20} />
              <div className="flex-1">
                <label className="block text-[10px] tracking-widest text-zinc-500 uppercase font-semibold">Guests</label>
                <span className="block text-xs font-light text-zinc-400 mt-1">2 Guests, 1 Suite</span>
              </div>
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="w-full bg-gold-gradient hover:brightness-95 text-black font-manrope text-xs font-semibold tracking-widest uppercase py-3.5 rounded-sm transition-all duration-300 flex justify-center items-center gap-2"
            >
              <Search size={14} /> Search
            </button>
          </motion.form>
        </div>
      </section>

      {/* Featured destinations */}
      <section className="max-w-7xl mx-auto px-6 py-28 space-y-16">
        <div className="text-center space-y-4">
          <span className="text-xs font-semibold tracking-[0.3em] text-luxury-gold uppercase">Signature Escapes</span>
          <h2 className="font-serif text-3xl md:text-5xl font-light text-white">Curated Destinations</h2>
          <div className="w-16 h-px bg-luxury-gold/50 mx-auto mt-6"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredDestinations.map((dest, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -8 }}
              className="bg-luxury-bronze/40 border border-white/5 rounded-sm overflow-hidden flex flex-col group transition-all duration-500 shadow-xl shadow-black/20"
            >
              <div className="h-72 overflow-hidden relative">
                <img
                  src={dest.image}
                  alt={dest.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-luxury-bronze/90 via-transparent to-transparent opacity-80"></div>
              </div>
              <div className="p-8 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="font-serif text-xl text-white group-hover:text-luxury-gold transition-colors duration-300">{dest.title}</h3>
                  <p className="text-xs text-zinc-400 font-light leading-relaxed">{dest.desc}</p>
                </div>
                <Link
                  to={`/hotels?city=${dest.city}`}
                  className="text-[10px] tracking-widest uppercase font-semibold text-luxury-champagne hover:text-luxury-gold transition-colors duration-300 flex items-center gap-1.5 pt-4"
                >
                  Explore Residences <ArrowRightIcon />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Animated Stats Section */}
      <section className="bg-luxury-bronze border-y border-white/5 py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {stats.map((stat, i) => (
            <div key={i} className="space-y-2">
              <h3 className="font-serif text-3xl md:text-5xl text-luxury-gold font-light tracking-wide">{stat.value}</h3>
              <p className="text-[10px] tracking-widest text-zinc-500 uppercase font-semibold">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Special Offers Section */}
      <section className="max-w-7xl mx-auto px-6 py-28 space-y-16">
        <div className="text-center space-y-4">
          <span className="text-xs font-semibold tracking-[0.3em] text-luxury-gold uppercase">Exclusive Privileges</span>
          <h2 className="font-serif text-3xl md:text-5xl font-light text-white">Seasonal Retainers</h2>
          <div className="w-16 h-px bg-luxury-gold/50 mx-auto mt-6"></div>
        </div>

        <div className="space-y-12">
          {offers.map((offer, i) => (
            <div
              key={i}
              className={`flex flex-col ${
                i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
              } border border-white/5 rounded-sm overflow-hidden bg-luxury-bronze/20 shadow-xl shadow-black/10`}
            >
              <div className="lg:w-1/2 h-80 lg:h-[400px] overflow-hidden">
                <img
                  src={offer.bg}
                  alt={offer.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-[1s]"
                />
              </div>
              <div className="lg:w-1/2 p-8 md:p-12 flex flex-col justify-center space-y-6">
                <span className="text-[9px] tracking-widest font-bold text-luxury-champagne border border-luxury-champagne/20 w-fit px-3 py-1 rounded-sm">
                  {offer.tag}
                </span>
                <h3 className="font-serif text-2xl md:text-3xl text-white">{offer.title}</h3>
                <p className="text-xs text-zinc-400 font-light leading-relaxed">{offer.description}</p>
                <div className="flex items-center justify-between border-t border-white/5 pt-6 mt-2">
                  <span className="text-sm font-manrope text-white font-medium">Starting at <span className="text-luxury-gold">{offer.price}</span></span>
                  <Link
                    to="/hotels"
                    className="px-6 py-2.5 bg-zinc-950 text-luxury-champagne hover:text-luxury-gold border border-luxury-champagne/30 text-xs tracking-widest font-semibold uppercase rounded-sm transition-all duration-300"
                  >
                    Inquire Reservation
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-luxury-bronze/40 py-24 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
          <Award className="text-luxury-gold mx-auto" size={32} />
          <h2 className="font-serif text-3xl font-light text-white">The Aurelia Experience</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-left pt-6">
            {testimonials.map((t, i) => (
              <div key={i} className="space-y-4 border-l border-luxury-gold/30 pl-6 py-2">
                <p className="font-serif text-sm leading-relaxed text-zinc-300 italic">
                  "{t.quote}"
                </p>
                <div>
                  <h4 className="text-xs font-semibold text-white tracking-wide">{t.author}</h4>
                  <p className="text-[10px] text-luxury-champagne tracking-widest uppercase">{t.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="max-w-3xl mx-auto px-6 py-28 space-y-16">
        <div className="text-center space-y-4">
          <span className="text-xs font-semibold tracking-[0.3em] text-luxury-gold uppercase">Concierge Answers</span>
          <h2 className="font-serif text-3xl font-light text-white">Frequently Asked</h2>
          <div className="w-16 h-px bg-luxury-gold/50 mx-auto mt-6"></div>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="border-b border-white/5 pb-4 transition-all duration-300"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full flex justify-between items-center text-left py-4 text-white hover:text-luxury-gold transition-colors duration-300"
              >
                <span className="font-serif text-sm md:text-base">{faq.q}</span>
                <ChevronDown
                  className={`text-luxury-champagne transition-transform duration-300 ${
                    activeFaq === idx ? 'rotate-180' : ''
                  }`}
                  size={18}
                />
              </button>
              
              {activeFaq === idx && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="pl-2 text-xs font-light leading-relaxed text-zinc-400 pb-4"
                >
                  {faq.a}
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

// Simple Arrow SVG component helper
const ArrowRightIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-3.5 h-3.5"
  >
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

export default LandingPage;
