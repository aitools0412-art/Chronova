import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Volume2, X, ChevronRight, Check } from 'lucide-react';
import { SoundPlayer } from './SoundPlayer';

interface TimerTabProps {
  onTimerActiveState: (active: boolean) => void;
}

export default function TimerTab({ onTimerActiveState }: TimerTabProps) {
  // Timer States:
  // - idle: user is selecting length
  // - running: counting down
  // - paused: frozen
  const [status, setStatus] = useState<"idle" | "running" | "paused">("idle");
  
  // Total duration selected in seconds
  const [totalSeconds, setTotalSeconds] = useState(900); // Default 15 minutes = 900s
  // Remaining seconds active counting down
  const [remainingSeconds, setRemainingSeconds] = useState(900);

  // Hour, Min, Sec pickers (for idle state adjustment)
  const [pickerHours, setPickerHours] = useState(0);
  const [pickerMinutes, setPickerMinutes] = useState(15);
  const [pickerSeconds, setPickerSeconds] = useState(0);

  // sound choice
  const [soundChoice, setSoundChoice] = useState("Radar");
  const [isSoundModalOpen, setIsSoundModalOpen] = useState(false);
  const [isAlarmActive, setIsAlarmActive] = useState(false);

  const timerIntervalRef = useRef<any>(null);
  const soundList = ["Radar", "Chime", "Sonar", "Cosmic Bell", "Harp"];

  // Sync state to parent so App.tsx lock indicators or ambient highlights change if needed
  useEffect(() => {
    onTimerActiveState(status === "running");
  }, [status]);

  // Handle ticking timer
  useEffect(() => {
    if (status === "running") {
      timerIntervalRef.current = setInterval(() => {
        setRemainingSeconds(prev => {
          if (prev <= 1) {
            // Timer finished!
            handleTimerFinished();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [status]);

  const handleTimerFinished = () => {
    setStatus("idle");
    setIsAlarmActive(true);
    SoundPlayer.playTimerFinished();
  };

  const stopAlarm = () => {
    setIsAlarmActive(false);
    SoundPlayer.stop();
  };

  const handleStartPause = () => {
    if (status === "idle") {
      // Calculate selected seconds from pickers
      const total = (pickerHours * 3600) + (pickerMinutes * 60) + pickerSeconds;
      if (total <= 0) return; // Prevent 0 time

      setStatus("running");
      setTotalSeconds(total);
      setRemainingSeconds(total);
    } else if (status === "running") {
      setStatus("paused");
    } else if (status === "paused") {
      setStatus("running");
    }
  };

  const handleCancel = () => {
    setStatus("idle");
    setRemainingSeconds(totalSeconds);
    stopAlarm();
  };

  // Convert preset click to immediate launching
  const handlePresetClick = (minutes: number) => {
    const secs = minutes * 60;
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
    setStatus("running");
    
    // Update individual picker state as sync
    setPickerHours(Math.floor(minutes / 60));
    setPickerMinutes(minutes % 60);
    setPickerSeconds(0);
  };

  // Calculating display digits
  const getDisplayTimes = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return {
      hStr: String(h).padStart(2, '0'),
      mStr: String(m).padStart(2, '0'),
      sStr: String(s).padStart(2, '0')
    };
  };

  const { hStr, mStr, sStr } = getDisplayTimes(
    status === "idle" 
      ? (pickerHours * 3600) + (pickerMinutes * 60) + pickerSeconds 
      : remainingSeconds
  );

  // SVG Radial Ring Calculation
  const progressPercentage = status === "idle" ? 100 : (remainingSeconds / totalSeconds) * 100;
  // Svg circle circumference for r=115 is 2 * PI * r = 722.56
  const strokeDashoffset = 722.56 - (progressPercentage / 100) * 722.56;

  return (
    <div className="w-full max-w-[600px] mx-auto pt-6 px-4 pb-28 flex flex-col items-center">
      
      {/* Alarm Finished Popup Overlay */}
      <AnimatePresence>
        {isAlarmActive && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-[#ff9f0a] text-[#2b1700] rounded-2xl p-4 shadow-2xl flex items-center gap-4 border border-[#ffddbb] max-w-sm w-[90%]"
          >
            <div className="flex-1">
              <p className="font-bold text-sm tracking-wider uppercase">TIMER EXPIRED!</p>
              <p className="text-xs opacity-90 mt-1">Your timer set for {(totalSeconds / 60).toFixed(0)} minutes completed.</p>
            </div>
            <button 
              onClick={stopAlarm}
              className="bg-[#2b1700] text-orange-400 font-bold px-4 py-2 rounded-xl text-xs active:scale-95 transition-transform"
            >
              STOP
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main interactive progress ring circle area */}
      <div className="relative w-full aspect-square max-w-[280px] flex items-center justify-center mb-10 mt-4">
        {/* SVG Circle Progress indicator */}
        <svg className="absolute w-full h-full -rotate-90 select-none" viewBox="0 0 250 250">
          {/* Base track */}
          <circle
            cx="125"
            cy="125"
            r="115"
            fill="transparent"
            stroke="#1C1C1E"
            strokeWidth="8"
          />
          {/* Glowing active loader track with spring-like physics */}
          <motion.circle
            cx="125"
            cy="125"
            r="115"
            fill="transparent"
            stroke="#ff9f0a"
            strokeWidth="8"
            strokeDasharray="722.56"
            animate={{ strokeDashoffset }}
            transition={{ duration: status === 'idle' ? 0.3 : 1, ease: 'linear' }}
            strokeLinecap="round"
          />
        </svg>

        {/* Floating elements inside Circle */}
        <div className="flex flex-col items-center z-10 text-center">
          {status === "idle" ? (
            // Idle state: Custom slider or micro input spinners
            <div className="flex flex-col items-center justify-center px-4">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">Adjust Time</span>
              <div className="flex items-center space-x-2">
                <div className="flex flex-col items-center">
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={pickerHours}
                    onChange={(e) => setPickerHours(Math.max(0, Math.min(23, parseInt(e.target.value) || 0)))}
                    className="w-12 bg-[#2C2C2E]/40 border-none outline-none rounded-lg p-1 text-center text-xl font-semibold text-white focus:ring-1 focus:ring-orange-400 tabular-nums"
                  />
                  <span className="text-[10px] text-gray-400 mt-1">hrs</span>
                </div>
                <span className="text-xl text-gray-400 font-thin mb-5">:</span>
                <div className="flex flex-col items-center">
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={pickerMinutes}
                    onChange={(e) => setPickerMinutes(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                    className="w-12 bg-[#2C2C2E]/40 border-none outline-none rounded-lg p-1 text-center text-xl font-semibold text-white focus:ring-1 focus:ring-orange-400 tabular-nums"
                  />
                  <span className="text-[10px] text-gray-400 mt-1">min</span>
                </div>
                <span className="text-xl text-gray-400 font-thin mb-5">:</span>
                <div className="flex flex-col items-center">
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={pickerSeconds}
                    onChange={(e) => setPickerSeconds(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                    className="w-12 bg-[#2C2C2E]/40 border-none outline-none rounded-lg p-1 text-center text-xl font-semibold text-white focus:ring-1 focus:ring-orange-400 tabular-nums"
                  />
                  <span className="text-[10px] text-gray-400 mt-1">sec</span>
                </div>
              </div>
            </div>
          ) : (
            // Active countdown mode showing digital elements
            <div className="flex flex-col items-center">
              <div className="flex items-baseline font-light text-[48px] text-white tracking-tighter leading-none tabular-nums select-none">
                <span>{hStr}</span>
                <span className="text-3xl text-gray-500 mx-0.5">:</span>
                <span>{mStr}</span>
                <span className="text-3xl text-gray-500 mx-0.5">:</span>
                <span>{sStr}</span>
              </div>
              <div className="flex justify-center space-x-7 mt-1.5 text-[10px] text-gray-400 uppercase font-semibold letter-spacing-widest select-none">
                <span>hours</span>
                <span>min</span>
                <span>sec</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Button controls cluster */}
      <div className="w-full max-w-[340px] flex justify-between items-center mb-8">
        {/* Cancel Button */}
        <button
          onClick={handleCancel}
          disabled={status === "idle" && !isAlarmActive}
          className={`w-20 h-20 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
            status === "idle" && !isAlarmActive
              ? "bg-[#1C1C1E]/20 border-gray-900 text-gray-600 cursor-not-allowed"
              : "bg-[#1C1C1E] border-gray-700 text-gray-300 active:scale-90"
          }`}
        >
          <span className="text-sm font-semibold">Cancel</span>
        </button>

        {/* Start / Pause Button */}
        <button
          onClick={handleStartPause}
          className={`w-20 h-20 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
            status === "running"
              ? "bg-red-500/15 border-red-500 text-red-500 active:scale-90"
              : "bg-[#30D158]/15 border-[#30D158] text-[#30D158] active:scale-90"
          }`}
        >
          <span className="text-sm font-bold">
            {status === "running" ? "Pause" : "Start"}
          </span>
        </button>
      </div>

      {/* Ringtones Option */}
      <div className="w-full bg-[#1C1C1E] border border-gray-800/80 rounded-2xl overflow-hidden mb-8 shadow-sm">
        <button
          onClick={() => setIsSoundModalOpen(true)}
          className="w-full flex items-center justify-between px-4 py-4 hover:bg-[#2C2C2E]/50 transition-colors cursor-pointer text-left"
        >
          <span className="text-white font-medium text-sm">When Timer Ends</span>
          <div className="flex items-center text-gray-400">
            <span className="text-sm font-medium mr-1">{soundChoice}</span>
            <ChevronRight size={16} />
          </div>
        </button>
      </div>

      {/* Recents presets panel */}
      <div className="w-full text-left">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 pl-1 select-none">
          RECENTS
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { display: "1:00", min: 1, label: "1 min" },
            { display: "5:00", min: 5, label: "5 min" },
            { display: "10:00", min: 10, label: "10 min" },
            { display: "15:00", min: 15, label: "15 min" }
          ].map((item) => (
            <button
              key={item.min}
              onClick={() => handlePresetClick(item.min)}
              className="bg-[#1C1C1E] border border-gray-800/60 p-4 rounded-xl flex flex-col space-y-1 hover:bg-[#2C2C2E] active:scale-95 transition-all text-left cursor-pointer shadow-sm"
            >
              <span className="text-lg font-bold text-white tracking-tight tabular-nums">
                {item.display}
              </span>
              <span className="text-xs text-gray-400">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Ringtone Selection Modal Popup overlay */}
      <AnimatePresence>
        {isSoundModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1C1C1E] border border-[#38383A] w-full max-w-[380px] rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="p-4 border-b border-[#38383A] flex justify-between items-center bg-[#1C1C1E]">
                <h3 className="text-base font-bold text-white">Select Sound</h3>
                <button 
                  onClick={() => setIsSoundModalOpen(false)}
                  className="p-1 rounded-full text-gray-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="divide-y divide-[#2C2C2E]">
                {soundList.map((sound) => {
                  const isSelected = soundChoice === sound;
                  return (
                    <button
                      key={sound}
                      onClick={() => {
                        setSoundChoice(sound);
                        setIsSoundModalOpen(false);
                      }}
                      className="w-full flex items-center justify-between py-3.5 px-4 hover:bg-[#2C2C2E]/60 text-left text-sm transition-colors cursor-pointer"
                    >
                      <span className={`font-medium ${isSelected ? 'text-orange-400' : 'text-white'}`}>
                        {sound}
                      </span>
                      {isSelected && <Check size={16} className="text-orange-400" />}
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
