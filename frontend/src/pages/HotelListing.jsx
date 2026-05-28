import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { hotelAPI } from '../services/api';
import { HotelCardSkeleton } from '../components/Skeleton';
import { motion } from 'framer-motion';
import { Star, MapPin, SlidersHorizontal, Search, RotateCcw } from 'lucide-react';

const HotelListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const [cityInput, setCityInput] = useState(searchParams.get('city') || '');
  const [priceMin, setPriceMin] = useState(searchParams.get('priceMin') || '');
  const [priceMax, setPriceMax] = useState(searchParams.get('priceMax') || '');
  const [rating, setRating] = useState(searchParams.get('rating') || '');
  const [roomType, setRoomType] = useState(searchParams.get('roomType') || '');

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchParams.get('city')) params.city = searchParams.get('city');
      if (searchParams.get('priceMin')) params.priceMin = searchParams.get('priceMin');
      if (searchParams.get('priceMax')) params.priceMax = searchParams.get('priceMax');
      if (searchParams.get('rating')) params.rating = searchParams.get('rating');
      if (searchParams.get('roomType')) params.roomType = searchParams.get('roomType');

      const res = await hotelAPI.getAll(params);
      if (res.data && res.data.success) {
        setHotels(res.data.data);
      } else {
        setHotels([]);
      }
    } catch (err) {
      console.error('Error fetching hotels:', err.message);
      setError('Could not fetch hotel listings. Please check microservice connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, [searchParams]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    const newParams = {};
    if (cityInput) newParams.city = cityInput;
    if (priceMin) newParams.priceMin = priceMin;
    if (priceMax) newParams.priceMax = priceMax;
    if (rating) newParams.rating = rating;
    if (roomType) newParams.roomType = roomType;
    setSearchParams(newParams);
  };

  const handleResetFilters = () => {
    setCityInput('');
    setPriceMin('');
    setPriceMax('');
    setRating('');
    setRoomType('');
    setSearchParams({});
  };

  const getStartingPrice = (rooms) => {
    if (!rooms || rooms.length === 0) return 0;
    return Math.min(...rooms.map((r) => r.pricePerNight));
  };

  return (
    <div className="min-h-screen bg-luxury-charcoal pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <form
            onSubmit={handleApplyFilters}
            className="glass-panel p-6 rounded-sm space-y-6 sticky top-28 shadow-xl shadow-black/25"
          >
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <span className="font-serif text-lg text-white flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-luxury-gold" /> Filters
              </span>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[10px] tracking-widest text-zinc-500 hover:text-luxury-gold uppercase transition-colors"
                title="Reset Filters"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            {/* City Search */}
            <div className="space-y-2">
              <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">City / Location</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Paris, Maldives"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-white/10 rounded-sm py-2 pl-3 pr-8 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-luxury-gold"
                />
                <Search size={14} className="absolute right-2.5 top-3 text-zinc-600" />
              </div>
            </div>

            {/* Room Type */}
            <div className="space-y-2">
              <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Suite Class</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full bg-zinc-950/80 border border-white/10 rounded-sm py-2 px-3 text-xs text-white focus:outline-none focus:border-luxury-gold"
              >
                <option value="">All Suites</option>
                <option value="Single">Single Room</option>
                <option value="Double">Double Suite</option>
                <option value="Deluxe">Deluxe Suite</option>
                <option value="Presidential Suite">Presidential Suite</option>
              </select>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Price per Night ($)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  className="bg-zinc-950/80 border border-white/10 rounded-sm py-2 px-3 text-xs text-white placeholder-zinc-700 w-full focus:outline-none focus:border-luxury-gold"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  className="bg-zinc-950/80 border border-white/10 rounded-sm py-2 px-3 text-xs text-white placeholder-zinc-700 w-full focus:outline-none focus:border-luxury-gold"
                />
              </div>
            </div>

            {/* Rating Filter */}
            <div className="space-y-2">
              <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Minimum Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full bg-zinc-950/80 border border-white/10 rounded-sm py-2 px-3 text-xs text-white focus:outline-none focus:border-luxury-gold"
              >
                <option value="">Any Rating</option>
                <option value="5">5 Stars only</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-gold-gradient text-black text-xs font-semibold tracking-widest uppercase py-3 rounded-sm hover:brightness-95 transition-all duration-300"
            >
              Apply Filter Selection
            </button>
          </form>
        </div>

        {/* Listings Display Grid */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <div>
              <h2 className="font-serif text-2xl text-white">Signature Properties</h2>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">
                {hotels.length} residences match your query
              </p>
            </div>
          </div>

          {error && (
            <div className="glass-panel p-8 text-center text-luxury-gold tracking-wide rounded-sm border-red-500/20">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <HotelCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <>
              {hotels.length === 0 ? (
                <div className="text-center py-20 bg-luxury-bronze/10 border border-white/5 rounded-sm">
                  <p className="text-zinc-500 text-sm font-light">No properties match your current search criteria.</p>
                  <button
                    onClick={handleResetFilters}
                    className="mt-4 text-xs font-semibold tracking-widest uppercase text-luxury-gold hover:underline"
                  >
                    Clear Filter Parameters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {hotels.map((hotel) => (
                    <motion.div
                      key={hotel._id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-luxury-bronze/35 border border-white/5 rounded-sm overflow-hidden flex flex-col group hover:shadow-2xl hover:shadow-black/40 hover:border-luxury-champagne/20 transition-all duration-500"
                    >
                      <div className="h-64 overflow-hidden relative">
                        <img
                          src={hotel.images[0] || 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80'}
                          alt={hotel.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.2s]"
                        />
                        <div className="absolute top-4 right-4 bg-luxury-charcoal/80 backdrop-blur-md px-3 py-1 rounded-sm border border-white/10 flex items-center gap-1">
                          <Star size={12} className="text-luxury-gold fill-luxury-gold" />
                          <span className="text-[10px] text-white font-medium">{hotel.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <span className="text-[9px] tracking-widest font-semibold text-luxury-champagne flex items-center gap-1">
                            <MapPin size={10} /> {hotel.city.toUpperCase()}
                          </span>
                          <h3 className="font-serif text-lg text-white group-hover:text-luxury-gold transition-colors duration-300">
                            {hotel.name}
                          </h3>
                          <p className="text-xs text-zinc-500 font-light line-clamp-2 leading-relaxed">
                            {hotel.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {hotel.amenities.slice(0, 3).map((am, idx) => (
                              <span
                                key={idx}
                                className="text-[9px] bg-white/[0.03] text-zinc-400 px-2 py-0.5 border border-white/5 rounded-sm font-light uppercase tracking-wider"
                              >
                                {am}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/5 flex justify-between items-end">
                          <div>
                            <span className="text-[9px] tracking-widest text-zinc-500 uppercase font-medium">Daily Reserve From</span>
                            <span className="block text-sm font-semibold text-white font-manrope">
                              $<span className="text-luxury-gold text-lg">{getStartingPrice(hotel.rooms)}</span>
                            </span>
                          </div>
                          
                          <Link
                            to={`/hotels/${hotel._id}`}
                            className="bg-zinc-950 border border-luxury-champagne/30 text-luxury-champagne hover:border-luxury-gold hover:text-luxury-gold px-4 py-2 text-[10px] tracking-widest uppercase font-semibold rounded-sm transition-all duration-300"
                          >
                            Explore Suites
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default HotelListing;
