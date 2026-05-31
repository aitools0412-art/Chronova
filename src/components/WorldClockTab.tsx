import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Search, X, Check } from 'lucide-react';
import { City, GLOBAL_CITIES, getTimezoneOffsetDiff } from '../data/cities';
import { Settings } from '../types';

interface WorldClockTabProps {
  isEditing: boolean;
  setIsEditing: (editing: boolean) => void;
  settings: Settings;
  onOpenSettings: () => void;
}

export default function WorldClockTab({
  isEditing,
  setIsEditing,
  settings,
  onOpenSettings
}: WorldClockTabProps) {
  // World cities list persisted in state (and we can initialize from localStorage)
  const [worldCities, setWorldCities] = useState<string[]>(() => {
    const saved = localStorage.getItem('world_cities');
    return saved ? JSON.parse(saved) : ["Cupertino", "London", "Tokyo", "Paris", "Sydney"];
  });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const saveCities = (list: string[]) => {
    setWorldCities(list);
    localStorage.setItem('world_cities', JSON.stringify(list));
  };

  const handleAddCity = (city: City) => {
    if (!worldCities.includes(city.name)) {
      const updated = [...worldCities, city.name];
      saveCities(updated);
    }
    setIsAddOpen(false);
    setSearchQuery("");
  };

  const handleDeleteCity = (cityName: string) => {
    const updated = worldCities.filter(name => name !== cityName);
    saveCities(updated);
  };

  // Find exact city object or calculate offset of worldCities list relative to settings.primaryCity
  const primaryCityData = GLOBAL_CITIES.find(c => c.name === settings.primaryCity) || GLOBAL_CITIES[0];

  const filteredSearchCities = GLOBAL_CITIES.filter(city => {
    const isAlreadyAdded = worldCities.includes(city.name);
    const matchesSearch = city.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          city.country.toLowerCase().includes(searchQuery.toLowerCase());
    return !isAlreadyAdded && matchesSearch;
  });

  return (
    <div className="w-full max-w-[600px] mx-auto pt-4 px-4 pb-28">
      {/* Header Info */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight text-white">World Clock</h2>
        {!isEditing && (
          <button 
            id="add-city-btn"
            onClick={() => setIsAddOpen(true)}
            className="w-9 h-9 rounded-full bg-[#1C1C1E] border border-[#38383A] flex items-center justify-center text-orange-400 hover:bg-[#2C2C2E] active:scale-95 transition-all"
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      {/* City List */}
      <div className="flex flex-col space-y-1">
        <AnimatePresence initial={false}>
          {worldCities.map((cityName) => {
            const city = GLOBAL_CITIES.find(c => c.name === cityName);
            if (!city) return null;

            // Calculate offset relative to primary city selected in settings
            const { diffHours, sameDay, formattedTargetTime, isAM, displayTime } = getTimezoneOffsetDiff(
              city.timezone,
              primaryCityData.timezone
            );

            const offsetSign = diffHours >= 0 ? `+${diffHours}` : `${diffHours}`;
            const offsetLabelStr = cityName === settings.primaryCity 
              ? "Primary City" 
              : `${sameDay}, ${offsetSign}HRS`;

            return (
              <motion.div
                key={cityName}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.2 }}
                className="group flex items-center justify-between py-4 border-b border-[#1C1C1E] hover:bg-[#1C1C1E]/30 px-2 rounded-lg transition-colors"
              >
                {/* Delete button shown in Edit Mode */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <AnimatePresence initial={false}>
                    {isEditing && (
                      <motion.button
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto', marginRight: 8 }}
                        exit={{ opacity: 0, width: 0 }}
                        onClick={() => handleDeleteCity(cityName)}
                        className="p-1 h-7 w-7 rounded-full bg-red-600/20 text-red-500 hover:bg-red-600/40 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </motion.button>
                    )}
                  </AnimatePresence>

                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] text-gray-400 font-medium">
                      {offsetLabelStr}
                    </span>
                    <span className="text-xl font-semibold text-white tracking-tight truncate">
                      {cityName}
                    </span>
                  </div>
                </div>

                {/* Clock Display */}
                <div className="flex items-baseline font-display bg-transparent text-right select-none pl-4">
                  <span className="text-5xl font-light text-white tracking-tighter tabular-nums" style={{ fontFeatureSettings: '"tnum"' }}>
                    {settings.is24Hour ? formattedTargetTime : displayTime}
                  </span>
                  {!settings.is24Hour && (
                    <span className="text-sm font-semibold text-gray-300 uppercase ml-1">
                      {isAM ? 'AM' : 'PM'}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {worldCities.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-12 text-center text-gray-500"
          >
            No cities selected. Click "+" to add a city.
          </motion.div>
        )}
      </div>

      {/* Atmospheric Visual Card matching spec */}
      <div className="mt-10 rounded-2xl overflow-hidden relative h-44 group shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
        <img
          alt="City Skyline"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 select-none"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDmkdfMJ4EmomulBvM2SaonDZhCqJfeBWetdZRWIJGRoLT_U_o7P0i6p2iibM_8-E7gzmxEZ7bbNp9Bhwej55RaLkT1-Kch2kpSLO-ssLhYULxeLFzE7gBh2fKX5Ffis4N2sYCTJlSORpO3GXx_FnM-0SalULtVV30XFc9yqffQJI-6r2UX7ZID2DdfoBMPzc5v7TA3x9vVkvUIgGuyywtu0Gb8Q_RFEaItngA4lMGqyTv1JFyM4By9k7e20sDHRYLBvopm7K05fQs"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-5 left-5 z-20">
          <p className="text-[11px] font-semibold text-orange-400 uppercase tracking-[0.15em] mb-1">
            Global Synchronization
          </p>
          <p className="text-body-sm text-gray-300 opacity-90 font-medium">
            Track time across 24 timezones
          </p>
        </div>
      </div>

      {/* Search & Add City Modal Overlay */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-[#1C1C1E] border border-[#38383A] w-full max-w-[480px] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-4 border-b border-[#38383A] flex justify-between items-center bg-[#1C1C1E]">
                <h3 className="text-lg font-bold text-white">Choose a City</h3>
                <button 
                  onClick={() => setIsAddOpen(false)}
                  className="p-1 rounded-full text-gray-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Search input bar */}
              <div className="p-3 bg-[#1C1C1E]">
                <div className="relative flex items-center bg-[#2C2C2E] rounded-lg px-3 py-2 text-gray-400 focus-within:text-white">
                  <Search size={16} className="mr-2" />
                  <input
                    type="text"
                    placeholder="Search city or country"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent border-none outline-none text-white w-full text-sm placeholder-gray-500"
                    autoFocus
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")}>
                      <X size={14} className="text-gray-400 hover:text-white" />
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Suggestion List */}
              <div className="flex-1 overflow-y-auto max-h-[350px]">
                {filteredSearchCities.length > 0 ? (
                  filteredSearchCities.map((city) => (
                    <button
                      key={city.name}
                      onClick={() => handleAddCity(city)}
                      className="w-full flex items-center justify-between py-3 px-4 hover:bg-[#2C2C2E] border-b border-[#2C2C2E]/50 text-left transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-white font-medium text-base">{city.name}</div>
                        <div className="text-xs text-gray-400">{city.country}</div>
                      </div>
                      <div className="text-[13px] text-orange-400 pr-1">
                        UTC{city.baseOffsetHours >= 0 ? `+${city.baseOffsetHours}` : city.baseOffsetHours}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="py-12 text-center text-gray-500 text-sm">
                    No matching cities found or cities already added.
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
