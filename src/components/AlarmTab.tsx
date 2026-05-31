import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Plus, Trash2, X, Check, Bell } from 'lucide-react';
import { Alarm, Settings } from '../types';

interface AlarmTabProps {
  isEditing: boolean;
  setIsEditing: (editing: boolean) => void;
  settings: Settings;
  onOpenSettings: () => void;
}

export default function AlarmTab({
  isEditing,
  setIsEditing,
  settings,
  onOpenSettings
}: AlarmTabProps) {
  // Setup alarm list with some default matching mockups
  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const saved = localStorage.getItem('alarms');
    return saved ? JSON.parse(saved) : [
      { id: '1', time: '07:00', label: 'Wake Up', repeats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], active: true },
      { id: '2', time: '08:15', label: 'Gym Session', repeats: ['Mon', 'Wed', 'Fri'], active: true },
      { id: '3', time: '09:30', label: 'Weekend Brunch', repeats: ['Sat', 'Sun'], active: false },
      { id: '4', time: '23:00', label: 'Wind Down', repeats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], active: true },
    ];
  });

  // Sleep | Wake up Alarm state
  const [sleepSchedule, setSleepSchedule] = useState<{
    enabled: boolean;
    sleepTime: string;
    wakeTime: string;
  }>(() => {
    const saved = localStorage.getItem('sleep_schedule');
    return saved ? JSON.parse(saved) : { enabled: false, sleepTime: '23:00', wakeTime: '07:00' };
  });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSleepSetupOpen, setIsSleepSetupOpen] = useState(false);

  // New alarm form state
  const [newTime, setNewTime] = useState("07:00");
  const [newLabel, setNewLabel] = useState("");
  const [newRepeats, setNewRepeats] = useState<string[]>([]);

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const saveAlarms = (list: Alarm[]) => {
    setAlarms(list);
    localStorage.setItem('alarms', JSON.stringify(list));
  };

  const saveSleepSchedule = (sched: typeof sleepSchedule) => {
    setSleepSchedule(sched);
    localStorage.setItem('sleep_schedule', JSON.stringify(sched));
  };

  const handleToggleAlarm = (id: string) => {
    const updated = alarms.map(alarm => 
      alarm.id === id ? { ...alarm, active: !alarm.active } : alarm
    );
    saveAlarms(updated);
  };

  const handleAddAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    const [h, m] = newTime.split(':');
    const newAlarm: Alarm = {
      id: Date.now().toString(),
      time: newTime,
      label: newLabel || "Alarm",
      repeats: newRepeats,
      active: true
    };
    const updated = [...alarms, newAlarm].sort((a,b) => a.time.localeCompare(b.time));
    saveAlarms(updated);
    setIsAddOpen(false);
    resetForm();
  };

  const handleDeleteAlarm = (id: string) => {
    const updated = alarms.filter(alarm => alarm.id !== id);
    saveAlarms(updated);
  };

  const resetForm = () => {
    setNewTime("07:00");
    setNewLabel("");
    setNewRepeats([]);
  };

  const toggleRepeatDay = (day: string) => {
    if (newRepeats.includes(day)) {
      setNewRepeats(newRepeats.filter(d => d !== day));
    } else {
      setNewRepeats([...newRepeats, day]);
    }
  };

  // Human readable schedule string format
  const formatRepeats = (repeats: string[]) => {
    if (repeats.length === 0) return "Never";
    if (repeats.length === 7) return "Every day";
    
    const hasWeekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].every(d => repeats.includes(d));
    const hasWeekends = ['Sat', 'Sun'].every(d => repeats.includes(d));
    const onlyWeekdays = repeats.length === 5 && hasWeekdays;
    const onlyWeekends = repeats.length === 2 && hasWeekends;

    if (onlyWeekdays) return "Weekdays";
    if (onlyWeekends) return "Weekends";

    return repeats.join(', ');
  };

  // Convert 24h internal time format ("HH:MM") to customized format 12h/24h
  const formatAlarmTimeDisplay = (time24: string) => {
    const [hoursStr, minutesStr] = time24.split(':');
    const hours = parseInt(hoursStr, 10);
    
    if (settings.is24Hour) {
      return { time: time24, period: "" };
    } else {
      const isPM = hours >= 12;
      const displayHours = hours % 12 === 0 ? 12 : hours % 12;
      return {
        time: `${String(displayHours).padStart(2, '0')}:${minutesStr}`,
        period: isPM ? "PM" : "AM"
      };
    }
  };

  return (
    <div className="w-full max-w-[600px] mx-auto pt-4 px-4 pb-28">
      {/* Upper header action additions */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight text-white">Alarms</h2>
        {!isEditing && (
          <button 
            id="add-alarm-btn"
            onClick={() => setIsAddOpen(true)}
            className="w-9 h-9 rounded-full bg-[#1C1C1E] border border-[#38383A] flex items-center justify-center text-orange-400 hover:bg-[#2C2C2E] active:scale-95 transition-all"
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      {/* Sleep | Wake Up Section */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Moon size={20} className="text-orange-400 fill-orange-400" />
          <h3 className="text-lg font-bold text-white">Sleep | Wake Up</h3>
        </div>

        <div className="bg-[#1C1C1E] border border-[#38383A] rounded-2xl p-4 flex items-center justify-between shadow-md">
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              {sleepSchedule.enabled ? "ACTIVE SCHEDULE" : "NO ALARM"}
            </span>
            <span className="text-base text-gray-300 mt-1">
              {sleepSchedule.enabled 
                ? `Sleep at ${formatAlarmTimeDisplay(sleepSchedule.sleepTime).time} ${formatAlarmTimeDisplay(sleepSchedule.sleepTime).period} | Wake at ${formatAlarmTimeDisplay(sleepSchedule.wakeTime).time} ${formatAlarmTimeDisplay(sleepSchedule.wakeTime).period}`
                : "Tomorrow Morning"}
            </span>
          </div>
          <button 
            onClick={() => setIsSleepSetupOpen(true)}
            className="bg-[#2C2C2E] text-orange-400 px-4 py-1.5 rounded-full text-xs font-semibold hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {sleepSchedule.enabled ? "CHANGE" : "SET UP"}
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500 leading-relaxed pl-1">
          Schedule your sleep and wake times to help you get better rest.
        </p>
      </section>

      {/* Other Alarms Section */}
      <section>
        <h3 className="text-lg font-bold text-gray-300 mb-3 pl-1">Other</h3>
        
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {alarms.map((alarm) => {
              const { time, period } = formatAlarmTimeDisplay(alarm.time);
              const alarmDetail = `${alarm.label}, ${formatRepeats(alarm.repeats)}`;

              return (
                <motion.div
                  key={alarm.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`bg-[#1C1C1E] border border-[#38383A]/60 rounded-2xl p-4 flex items-center justify-between transition-opacity duration-300 ${
                    alarm.active ? 'opacity-100' : 'opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <AnimatePresence initial={false}>
                      {isEditing && (
                        <motion.button
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto', marginRight: 8 }}
                          exit={{ opacity: 0, width: 0 }}
                          onClick={() => handleDeleteAlarm(alarm.id)}
                          className="p-1 h-7 w-7 rounded-full bg-red-600/20 text-red-500 hover:bg-red-600/40 flex items-center justify-center active:scale-95 transition-transform"
                        >
                          <Trash2 size={15} />
                        </motion.button>
                      )}
                    </AnimatePresence>

                    <div className="flex flex-col min-w-0">
                      <div className="flex items-baseline">
                        <span className="text-[40px] font-light leading-none text-white tracking-tight tabular-nums select-none">
                          {time}
                        </span>
                        {period && (
                          <span className="text-sm font-semibold text-gray-400 uppercase ml-1">
                            {period}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400 mt-1 truncate">
                        {alarmDetail}
                      </span>
                    </div>
                  </div>

                  {/* iOS Toggle switch */}
                  {!isEditing && (
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        checked={alarm.active}
                        onChange={() => handleToggleAlarm(alarm.id)}
                        className="sr-only peer"
                      />
                      <div className="w-[51px] h-[31px] bg-[#38383A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-[27px] after:w-[27px] after:transition-all peer-checked:bg-[#30D158]" />
                    </label>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>

          {alarms.length === 0 && (
            <div className="py-12 text-center text-gray-500">
              No alarms set. Click "+" to create one.
            </div>
          )}
        </div>
      </section>

      {/* Add Alarm Modal Overlay */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1C1C1E] border border-[#38383A] w-full max-w-[440px] rounded-2xl shadow-xl overflow-hidden"
            >
              <form onSubmit={handleAddAlarm}>
                <div className="p-4 border-b border-[#38383A] flex justify-between items-center bg-[#1C1C1E]">
                  <h3 className="text-lg font-bold text-white">Add Alarm</h3>
                  <button 
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="p-1 rounded-full text-gray-400 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="p-5 space-y-5">
                  {/* Time picker input */}
                  <div className="flex flex-col items-center">
                    <label className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Select Time</label>
                    <input
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="bg-[#2C2C2E] text-white border-none text-4xl p-3 px-6 rounded-2xl font-light tracking-wide focus:ring-1 focus:ring-orange-400 outline-none tabular-nums"
                      required
                    />
                  </div>

                  {/* Label description input */}
                  <div className="flex flex-col">
                    <label className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Label</label>
                    <input
                      type="text"
                      placeholder="Alarm Label (e.g. Gym, Wake Up)"
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      className="bg-[#2C2C2E] text-white text-sm border-none p-3 rounded-xl focus:ring-1 focus:ring-orange-400 outline-none"
                    />
                  </div>

                  {/* Repeat Days Selection */}
                  <div className="flex flex-col">
                    <label className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Repeat Day</label>
                    <div className="grid grid-cols-7 gap-1">
                      {daysOfWeek.map((day) => {
                        const active = newRepeats.includes(day);
                        return (
                          <button
                            type="button"
                            key={day}
                            onClick={() => toggleRepeatDay(day)}
                            className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              active 
                                ? 'bg-[#ff9f0a] text-[#2b1700]' 
                                : 'bg-[#2C2C2E] text-gray-400 hover:text-white'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-[#1C1C1E] border-t border-[#38383A] flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="flex-1 bg-[#2C2C2E] text-white p-3 rounded-xl hover:bg-neutral-800 transition-colors font-medium text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-orange-400 text-[#482900] p-3 rounded-xl hover:opacity-90 transition-opacity font-bold text-sm cursor-pointer"
                  >
                    Save Alarm
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sleep Setup Modal Overlay */}
      <AnimatePresence>
        {isSleepSetupOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1C1C1E] border border-[#38383A] w-full max-w-[420px] rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="p-4 border-b border-[#38383A] flex justify-between items-center bg-[#1C1C1E]">
                <h3 className="text-lg font-bold text-white">Sleep Schedule Setup</h3>
                <button 
                  onClick={() => setIsSleepSetupOpen(false)}
                  className="p-1 rounded-full text-gray-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-5 space-y-5">
                {/* Enabled Toggle */}
                <div className="flex items-center justify-between pb-3 border-b border-[#2C2C2E]">
                  <span className="text-white font-medium text-sm">Enable Sleep Alarm</span>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={sleepSchedule.enabled}
                      onChange={(e) => saveSleepSchedule({ ...sleepSchedule, enabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-[51px] h-[31px] bg-[#38383A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-[27px] after:w-[27px] after:transition-all peer-checked:bg-[#30D158]" />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col items-center p-3 bg-[#2C2C2E] rounded-xl">
                    <span className="text-xs text-gray-400 font-medium uppercase mb-1">Sleep Time</span>
                    <input
                      type="time"
                      value={sleepSchedule.sleepTime}
                      disabled={!sleepSchedule.enabled}
                      onChange={(e) => saveSleepSchedule({ ...sleepSchedule, sleepTime: e.target.value })}
                      className={`bg-transparent text-white border-none text-2xl font-light text-center w-full focus:ring-0 cursor-pointer outline-none ${
                        !sleepSchedule.enabled && 'opacity-30'
                      }`}
                    />
                  </div>
                  <div className="flex flex-col items-center p-3 bg-[#2C2C2E] rounded-xl">
                    <span className="text-xs text-gray-400 font-medium uppercase mb-1">Wake Time</span>
                    <input
                      type="time"
                      value={sleepSchedule.wakeTime}
                      disabled={!sleepSchedule.enabled}
                      onChange={(e) => saveSleepSchedule({ ...sleepSchedule, wakeTime: e.target.value })}
                      className={`bg-transparent text-white border-none text-2xl font-light text-center w-full focus:ring-0 cursor-pointer outline-none ${
                        !sleepSchedule.enabled && 'opacity-30'
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#1C1C1E] border-t border-[#38383A] flex gap-3">
                <button
                  onClick={() => setIsSleepSetupOpen(false)}
                  className="flex-1 bg-orange-400 text-[#482900] p-3 rounded-xl font-bold text-center text-sm cursor-pointer hover:opacity-90 transition-opacity"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
