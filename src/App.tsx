import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  AlarmClock, 
  Timer as StopwatchIcon, 
  Hourglass, 
  Settings as SettingsIcon,
  Sliders,
  Plus
} from 'lucide-react';

import { Settings } from './types';
import WorldClockTab from './components/WorldClockTab';
import AlarmTab from './components/AlarmTab';
import StopwatchTab from './components/StopwatchTab';
import TimerTab from './components/TimerTab';
import SettingsTab from './components/SettingsTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<"world_clock" | "alarm" | "stopwatch" | "timer">("alarm");
  const [isEditing, setIsEditing] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Timer active state (to show subtle pulsing outline or glow on the timer icon in the tab item!)
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Load / Save Settings
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('clock_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error reading settings", e);
      }
    }
    return {
      theme: "dark",
      automaticTheme: false,
      is24Hour: true,
      snoozeDuration: 9,
      gradualVolume: false,
      primaryCity: "Cupertino",
      mapStyle: "Hybrid"
    };
  });

  useEffect(() => {
    localStorage.setItem('clock_settings', JSON.stringify(settings));
    
    // Auto-adjust theme based on time of day if automaticTheme is enabled
    if (settings.automaticTheme) {
      const hours = new Date().getHours();
      const isNight = hours >= 18 || hours < 6;
      const targetTheme = isNight ? "dark" : "light";
      if (settings.theme !== targetTheme) {
        setSettings(prev => ({ ...prev, theme: targetTheme }));
      }
    }

    // Apply dark/light styling class
    if (settings.theme === "dark") {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#000000';
      document.body.style.color = '#e3e2e7';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#F2F2F7';
      document.body.style.color = '#000000';
    }
  }, [settings.theme, settings.automaticTheme]);

  const handleUpdateSettings = (newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  // Reset Edit mode when tabs are changed
  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setIsEditing(false);
  };

  return (
    <div className={`min-h-screen font-sans antialiased text-white select-none pb-20 ${
      settings.theme === 'light' ? 'bg-[#F2F2F7] text-black' : 'bg-black text-[#e3e2e7]'
    }`}>
      
      {/* Top Application Bar Header conforming to specs */}
      <header className={`fixed top-0 left-0 w-full z-40 flex items-center justify-between px-4 h-14 border-b-[0.5px] transition-all ${
        settings.theme === 'light' 
          ? 'bg-white/80 border-[#E5E5EA] text-black' 
          : 'bg-black/8 w border-gray-800 text-white'
      } backdrop-blur-md`}>
        {/* Left Side: Edit button (World Clock & Alarm tabs only) */}
        <div className="w-16">
          {(activeTab === "world_clock" || activeTab === "alarm") ? (
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-[17px] font-medium text-orange-400 hover:opacity-80 active:scale-95 transition-all text-left"
            >
              {isEditing ? "Done" : "Edit"}
            </button>
          ) : null}
        </div>

        {/* Middle: Brand Title / Name */}
        <h1 className="text-[17px] font-semibold tracking-tight absolute left-1/2 -translate-x-1/2">
          Clock
        </h1>

        {/* Right Side: Options and settings */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsSettingsOpen(true)}
            id="settings-trigger-btn"
            className="p-1 text-orange-400 hover:bg-neutral-800/10 dark:hover:bg-neutral-200/10 rounded-full active:scale-95 transition-all"
            title="Options and Preferences"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </header>

      {/* Main tab panel render block */}
      <main className="pt-16 pb-4">
        {activeTab === "world_clock" && (
          <WorldClockTab 
            isEditing={isEditing} 
            setIsEditing={setIsEditing} 
            settings={settings}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}
        {activeTab === "alarm" && (
          <AlarmTab 
            isEditing={isEditing} 
            setIsEditing={setIsEditing} 
            settings={settings}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}
        {activeTab === "stopwatch" && (
          <StopwatchTab />
        )}
        {activeTab === "timer" && (
          <TimerTab onTimerActiveState={setIsTimerRunning} />
        )}
      </main>

      {/* Bottom Apple/iOS compliant navigation bar */}
      <nav className={`fixed bottom-0 left-0 w-full z-40 flex justify-around items-center h-16 border-t-[0.5px] transition-all pb-safe ${
        settings.theme === 'light'
          ? 'bg-white/85 border-[#E5E5EA]'
          : 'bg-black/85 border-gray-900'
      } backdrop-blur-md`}>
        
        {/* World clock navigation item */}
        <button
          onClick={() => handleTabChange("world_clock")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-90 ${
            activeTab === "world_clock" 
              ? 'text-orange-400' 
              : settings.theme === 'light' ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          <Globe size={22} className={activeTab === "world_clock" ? "stroke-[2.2px]" : "stroke-[1.8px]"} />
          <span className="text-[10px] font-medium uppercase mt-1 tracking-wider">World Clock</span>
        </button>

        {/* Alarm clock navigation item */}
        <button
          onClick={() => handleTabChange("alarm")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-90 ${
            activeTab === "alarm" 
              ? 'text-orange-400' 
              : settings.theme === 'light' ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          <AlarmClock size={22} className={activeTab === "alarm" ? "stroke-[2.2px]" : "stroke-[1.8px]"} />
          <span className="text-[10px] font-medium uppercase mt-1 tracking-wider">Alarm</span>
        </button>

        {/* Stopwatch navigation item */}
        <button
          onClick={() => handleTabChange("stopwatch")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-90 ${
            activeTab === "stopwatch" 
              ? 'text-orange-400' 
              : settings.theme === 'light' ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          <StopwatchIcon size={22} className={activeTab === "stopwatch" ? "stroke-[2.2px]" : "stroke-[1.8px]"} />
          <span className="text-[10px] font-medium uppercase mt-1 tracking-wider">Stopwatch</span>
        </button>

        {/* Timer countdown navigation item */}
        <button
          onClick={() => handleTabChange("timer")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all active:scale-90 ${
            activeTab === "timer" 
              ? 'text-orange-400' 
              : settings.theme === 'light' ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          <div className="relative">
            <Hourglass size={22} className={activeTab === "timer" ? "stroke-[2.2px]" : "stroke-[1.8px]"} />
            {isTimerRunning && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 rounded-full animate-ping" />
            )}
          </div>
          <span className="text-[10px] font-medium uppercase mt-1 tracking-wider">Timer</span>
        </button>

      </nav>

      {/* Settings Screen overlay as a full view block conforming to image 5 layout specs */}
      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsTab
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onClose={() => setIsSettingsOpen(false)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
