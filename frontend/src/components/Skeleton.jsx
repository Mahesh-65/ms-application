import React from 'react';

export const HotelCardSkeleton = () => {
  return (
    <div className="bg-luxury-bronze/40 border border-white/5 rounded-sm overflow-hidden animate-pulse">
      <div className="h-64 bg-zinc-900/60 w-full" />
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <div className="h-3 bg-zinc-900/60 w-1/4 rounded-sm" />
          <div className="h-3 bg-zinc-900/60 w-1/6 rounded-sm" />
        </div>
        <div className="h-6 bg-zinc-900/60 w-3/4 rounded-sm" />
        <div className="h-3 bg-zinc-900/60 w-1/2 rounded-sm" />
        <div className="flex gap-2">
          <div className="h-4 bg-zinc-900/60 w-12 rounded-sm" />
          <div className="h-4 bg-zinc-900/60 w-12 rounded-sm" />
          <div className="h-4 bg-zinc-900/60 w-12 rounded-sm" />
        </div>
        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
          <div className="space-y-1 w-1/3">
            <div className="h-3 bg-zinc-900/60 w-1/2 rounded-sm" />
            <div className="h-4 bg-zinc-900/60 w-full rounded-sm" />
          </div>
          <div className="h-9 bg-zinc-900/60 w-1/3 rounded-sm" />
        </div>
      </div>
    </div>
  );
};

export const HotelDetailsSkeleton = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 animate-pulse space-y-8">
      {/* Title */}
      <div className="space-y-3">
        <div className="h-8 bg-zinc-900/60 w-1/3 rounded-sm" />
        <div className="h-3 bg-zinc-900/60 w-1/4 rounded-sm" />
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[450px]">
        <div className="md:col-span-2 bg-zinc-900/60 rounded-sm" />
        <div className="bg-zinc-900/60 rounded-sm" />
        <div className="grid grid-rows-2 gap-4">
          <div className="bg-zinc-900/60 rounded-sm" />
          <div className="bg-zinc-900/60 rounded-sm" />
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-8">
        <div className="md:col-span-2 space-y-6">
          <div className="h-6 bg-zinc-900/60 w-1/4 rounded-sm" />
          <div className="space-y-2">
            <div className="h-4 bg-zinc-900/60 w-full rounded-sm" />
            <div className="h-4 bg-zinc-900/60 w-5/6 rounded-sm" />
            <div className="h-4 bg-zinc-900/60 w-4/5 rounded-sm" />
          </div>
          <div className="h-px bg-white/5" />
          <div className="h-6 bg-zinc-900/60 w-1/4 rounded-sm" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-10 bg-zinc-900/60 rounded-sm" />
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="bg-zinc-900/40 border border-white/5 h-[400px] rounded-sm p-6 space-y-6">
          <div className="h-6 bg-zinc-900/60 w-1/2 rounded-sm" />
          <div className="space-y-4">
            <div className="h-10 bg-zinc-900/60 w-full rounded-sm" />
            <div className="h-10 bg-zinc-900/60 w-full rounded-sm" />
          </div>
          <div className="h-12 bg-zinc-900/60 w-full rounded-sm" />
        </div>
      </div>
    </div>
  );
};
