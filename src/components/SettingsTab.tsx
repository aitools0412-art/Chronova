import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  Sun, 
  Moon, 
  Sparkles, 
  Clock, 
  BellOff, 
  Volume2, 
  Globe, 
  Map,
  X,
  Check
} from 'lucide-react';
import { ThemeMode, Settings } from '../types';
import { GLOBAL_CITIES } from '../data/cities';

interface SettingsTabProps {
  settings: Settings;
  onUpdateSettings: (newSettings: Partial<Settings>) => void;
  onClose: () => void;
}

export default function SettingsTab({
  settings,
  onUpdateSettings,
  onClose
}: SettingsTabProps) {
  // Modal toggle states
  const [isSnoozeModalOpen, setIsSnoozeModalOpen] = useState(false);
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  // Snooze, maps alternatives
  const snoozeOptions = [5, 9, 10, 15];
  const mapStyleOptions = ["Standard", "Satellite", "Hybrid"] as const;

  const handleResetSettings = () => {
    onUpdateSettings({
      theme: "dark",
      automaticTheme: false,
      is24Hour: true,
      snoozeDuration: 9,
      gradualVolume: false,
      primaryCity: "Cupertino",
      mapStyle: "Hybrid"
    });
    alert("All settings have been reset to factory defaults.");
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#000000] text-[#e3e2e7] overflow-y-auto pb-10">
      {/* Top App Header bar */}
      <header className="fixed top-0 left-0 w-full z-45 flex items-center justify-between px-4 h-14 bg-black/80 backdrop-blur-md border-b-[0.5px] border-gray-800">
        <button 
          onClick={onClose}
          className="flex items-center text-orange-400 font-medium active:scale-95 transition-transform"
        >
          <ChevronLeft className="mr-0.5" size={20} />
          <span className="text-[17px]">Clock</span>
        </button>
        <h1 className="text-[17px] font-semibold text-white absolute left-1/2 -translate-x-1/2">
          Settings
        </h1>
        <button 
          onClick={onClose}
          className="text-orange-400 font-semibold text-[17px] hover:opacity-80 active:scale-95 transition-transform"
        >
          Done
        </button>
      </header>

      {/* Main Settings Panel */}
      <main className="pt-20 px-4 max-w-[600px] mx-auto space-y-8">
        
        {/* Appearance Mode Section */}
        <section className="space-y-2">
          <h2 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest px-4">
            Appearance
          </h2>
          <div className="bg-[#1C1C1E] border-[0.5px] border-gray-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 flex flex-col items-center gap-6">
              <div className="flex justify-around w-full max-w-sm">
                
                {/* Light mode select preview selector */}
                <div 
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className="flex flex-col items-center gap-3 cursor-pointer group select-none"
                >
                  <div className={`w-20 h-32 bg-white rounded-xl border-2 overflow-hidden relative shadow-md transition-all ${
                    settings.theme === 'light' ? 'border-orange-400 scale-[1.03]' : 'border-transparent'
                  }`}>
                    <div className="absolute top-2 left-2 right-2 h-3 bg-gray-200 rounded" />
                    <div className="absolute top-7 left-2 right-2 space-y-1">
                      <div className="h-2 w-3/4 bg-gray-100 rounded" />
                      <div className="h-2 w-full bg-gray-100 rounded" />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-400">Light</span>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    settings.theme === 'light' ? 'border-orange-400 bg-orange-400' : 'border-gray-600'
                  }`}>
                    {settings.theme === 'light' && <div className="w-2.5 h-2.5 bg-[#2b1700] rounded-full" />}
                  </div>
                </div>

                {/* Dark preview selector */}
                <div 
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className="flex flex-col items-center gap-3 cursor-pointer group select-none"
                >
                  <div className={`w-20 h-32 bg-black rounded-xl border-2 overflow-hidden relative shadow-md transition-all ${
                    settings.theme === 'dark' ? 'border-orange-400 scale-[1.03]' : 'border-transparent'
                  }`}>
                    <div className="absolute top-2 left-2 right-2 h-3 bg-[#1C1C1E] rounded" />
                    <div className="absolute top-7 left-2 right-2 space-y-1">
                      <div className="h-2 w-3/4 bg-[#1C1C1E] rounded" />
                      <div className="h-2 w-full bg-[#1C1C1E] rounded" />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-400">Dark</span>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    settings.theme === 'dark' ? 'border-orange-400 bg-orange-400' : 'border-gray-600'
                  }`}>
                    {settings.theme === 'dark' && <div className="w-2.5 h-2.5 bg-[#2b1700] rounded-full" />}
                  </div>
                </div>

              </div>
            </div>

            {/* list border divider line */}
            <div className="border-t-[0.5px] border-gray-800/80 ml-4" />

            {/* Automatic toggle switch */}
            <div className="flex items-center justify-between p-4 bg-transparent">
              <div className="flex items-center gap-3">
                <Sparkles className="text-blue-400" size={18} />
                <span className="text-[17px] text-white">Automatic</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  type="checkbox"
                  checked={settings.automaticTheme}
                  onChange={(e) => onUpdateSettings({ automaticTheme: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-[51px] h-[31px] bg-[#38383A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-[27px] after:w-[27px] after:transition-all peer-checked:bg-[#30D158]" />
              </label>
            </div>
          </div>
          <p className="text-[13px] text-gray-500 px-4 leading-relaxed">
            Schedule appearance to change between Light and Dark mode automatically.
          </p>
        </section>

        {/* General Preferences section block */}
        <section className="space-y-2">
          <h2 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest px-4">
            General
          </h2>
          <div className="bg-[#1C1C1E] border-[0.5px] border-gray-800 rounded-2xl overflow-hidden shadow-sm">
            
            {/* 24-Hour mode */}
            <div className="flex items-center justify-between p-4 bg-transparent">
              <div className="flex items-center gap-3">
                <Clock className="text-purple-400" size={18} />
                <span className="text-[17px] text-white">24-Hour Time</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  type="checkbox"
                  checked={settings.is24Hour}
                  onChange={(e) => onUpdateSettings({ is24Hour: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-[51px] h-[31px] bg-[#38383A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-[27px] after:w-[27px] after:transition-all peer-checked:bg-[#30D158]" />
              </label>
            </div>

            <div className="border-t-[0.5px] border-gray-800/80 ml-4" />

            {/* Snooze duration */}
            <div 
              onClick={() => setIsSnoozeModalOpen(true)}
              className="flex items-center justify-between p-4 bg-transparent hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-3">
                <BellOff className="text-orange-400" size={18} />
                <span className="text-[17px] text-white">Snooze Duration</span>
              </div>
              <div className="flex items-center text-gray-400">
                <span className="text-sm mr-1">{settings.snoozeDuration} Minutes</span>
                <ChevronLeft className="rotate-180" size={16} />
              </div>
            </div>

            <div className="border-t-[0.5px] border-gray-800/80 ml-4" />

            {/* Gradual volume level info */}
            <div className="flex items-center justify-between p-4 bg-transparent">
              <div className="flex flex-1 items-center gap-3 min-w-0">
                <Volume2 className="text-green-400 shrink-0" size={18} />
                <div className="flex flex-col min-w-0">
                  <span className="text-[17px] text-white truncate">Gradual Volume</span>
                  <span className="text-[11px] text-gray-400">Increases over 30 seconds</span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  type="checkbox"
                  checked={settings.gradualVolume}
                  onChange={(e) => onUpdateSettings({ gradualVolume: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-[51px] h-[31px] bg-[#38383A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-[27px] after:w-[27px] after:transition-all peer-checked:bg-[#30D158]" />
              </label>
            </div>

          </div>
        </section>

        {/* World Clock offset referencing map style */}
        <section className="space-y-2">
          <h2 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest px-4">
            World Clock
          </h2>
          <div className="bg-[#1C1C1E] border-[0.5px] border-gray-800 rounded-2xl overflow-hidden shadow-sm">
            
            {/* Primary Reference Clock */}
            <div 
              onClick={() => setIsCityModalOpen(true)}
              className="flex items-center justify-between p-4 bg-transparent hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-3">
                <Globe className="text-red-400" size={18} />
                <span className="text-[17px] text-white">Primary City</span>
              </div>
              <div className="flex items-center text-gray-400">
                <span className="text-sm mr-1">{settings.primaryCity}</span>
                <ChevronLeft className="rotate-180" size={16} />
              </div>
            </div>

            <div className="border-t-[0.5px] border-gray-800/80 ml-4" />

            {/* Map Styles Selector */}
            <div 
              onClick={() => setIsMapModalOpen(true)}
              className="flex items-center justify-between p-4 bg-transparent hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-3">
                <Map className="text-yellow-400" size={18} />
                <span className="text-[17px] text-white">Map Style</span>
              </div>
              <div className="flex items-center text-gray-400">
                <span className="text-sm mr-1">{settings.mapStyle}</span>
                <ChevronLeft className="rotate-180" size={16} />
              </div>
            </div>

          </div>
        </section>

        {/* Danger reset button operations */}
        <section className="pt-2">
          <button 
            onClick={handleResetSettings}
            className="w-full bg-[#1c1c1e] text-red-500 hover:bg-neutral-900 border-[0.5px] border-gray-800 rounded-2xl p-4 font-semibold text-center transition-colors shadow-sm cursor-pointer"
          >
            Reset All Settings
          </button>
          <p className="text-center text-gray-500 text-xs mt-6 select-none">
            Clock Version 4.2.0 (Build 2024)
          </p>
        </section>

      </main>

      {/* SNOOZE SELECTION OVERLAY MODAL */}
      <AnimatePresence>
        {isSnoozeModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1C1C1E] border border-gray-800 w-full max-w-[340px] rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#1C1C1E]">
                <h3 className="text-sm font-bold text-white">Snooze Duration</h3>
                <button onClick={() => setIsSnoozeModalOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <div className="divide-y divide-[#2C2C2E]">
                {snoozeOptions.map(opt => {
                  const isSel = settings.snoozeDuration === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => {
                        onUpdateSettings({ snoozeDuration: opt });
                        setIsSnoozeModalOpen(false);
                      }}
                      className="w-full flex items-center justify-between py-3.5 px-4 hover:bg-[#2C2C2E]/60 text-left text-[15px] cursor-pointer"
                    >
                      <span className={isSel ? 'text-orange-400 font-semibold' : 'text-gray-200'}>
                        {opt} Minutes
                      </span>
                      {isSel && <Check size={16} className="text-orange-400" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRIMARY REFERENCE CITY SELECTOR MODAL */}
      <AnimatePresence>
        {isCityModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1C1C1E] border border-gray-800 w-full max-w-[380px] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#1C1C1E]">
                <h3 className="text-sm font-bold text-white">Select Primary City</h3>
                <button onClick={() => setIsCityModalOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-[#2C2C2E]">
                {GLOBAL_CITIES.map(city => {
                  const isSel = settings.primaryCity === city.name;
                  return (
                    <button
                      key={city.name}
                      onClick={() => {
                        onUpdateSettings({ primaryCity: city.name });
                        setIsCityModalOpen(false);
                      }}
                      className="w-full flex items-center justify-between py-3 px-4 hover:bg-[#2C2C2E]/60 text-left cursor-pointer"
                    >
                      <div>
                        <div className={`text-[15px] font-medium ${isSel ? 'text-orange-400' : 'text-white'}`}>{city.name}</div>
                        <div className="text-[11px] text-gray-500">{city.country}</div>
                      </div>
                      {isSel && <Check size={16} className="text-orange-400" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MAP STYLES SELECTION OVERLAY MODAL */}
      <AnimatePresence>
        {isMapModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1C1C1E] border border-gray-800 w-full max-w-[340px] rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#1C1C1E]">
                <h3 className="text-sm font-bold text-white">Select Map Style</h3>
                <button onClick={() => setIsMapModalOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <div className="divide-y divide-[#2C2C2E]">
                {mapStyleOptions.map(opt => {
                  const isSel = settings.mapStyle === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => {
                        onUpdateSettings({ mapStyle: opt });
                        setIsMapModalOpen(false);
                      }}
                      className="w-full flex items-center justify-between py-3.5 px-4 hover:bg-[#2C2C2E]/60 text-left text-[15px] cursor-pointer"
                    >
                      <span className={isSel ? 'text-orange-400 font-semibold' : 'text-gray-200'}>
                        {opt}
                      </span>
                      {isSel && <Check size={16} className="text-orange-400" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
