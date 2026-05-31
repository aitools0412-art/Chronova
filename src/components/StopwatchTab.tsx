import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Square, Pause, RotateCcw } from 'lucide-react';

export default function StopwatchTab() {
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0); // in ms
  const [laps, setLaps] = useState<number[]>([]);

  const timerRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);
  const totalAccumulatedRef = useRef<number>(0);

  // Clear timer on dismount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleStartStop = () => {
    if (!running) {
      // Start
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        const delta = Date.now() - startTimeRef.current;
        setTime(totalAccumulatedRef.current + delta);
      }, 10);
      setRunning(true);
    } else {
      // Stop
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      totalAccumulatedRef.current = time;
      setRunning(false);
    }
  };

  const handleLapReset = () => {
    if (running) {
      // Lap trigger
      setLaps([time, ...laps]);
    } else {
      // Reset trigger
      setTime(0);
      setLaps([]);
      totalAccumulatedRef.current = 0;
    }
  };

  const formatStopwatchTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);

    const minStr = String(minutes).padStart(2, '0');
    const secStr = String(seconds).padStart(2, '0');
    const centStr = String(centiseconds).padStart(2, '0');

    return `${minStr}:${secStr}.${centStr}`;
  };

  // Identify fastest and slowest laps when there are 2 or more laps
  let fastestLapIndex = -1;
  let slowestLapIndex = -1;

  if (laps.length >= 2) {
    // A lap duration is actually the split between index - 1 and index
    // But since laps contains the cumulative split times, let's calculate active lap segments
    // segments[i] = cumulative_at_i - cumulative_at_i+1 (since list is unshifted desc)
    const segments: number[] = [];
    for (let i = 0; i < laps.length; i++) {
      const nextTime = i === laps.length - 1 ? 0 : laps[i + 1];
      segments.push(laps[i] - nextTime);
    }

    let minVal = Infinity;
    let maxVal = -Infinity;

    segments.forEach((seg, index) => {
      if (seg < minVal) {
        minVal = seg;
        fastestLapIndex = index;
      }
      if (seg > maxVal) {
        maxVal = seg;
        slowestLapIndex = index;
      }
    });
  }

  return (
    <div className="w-full max-w-[600px] mx-auto pt-10 px-4 pb-28 flex flex-col items-center">
      {/* Big Stopwatch Display */}
      <div className="w-full py-16 flex justify-center text-center select-none">
        <h1 
          className="text-[72px] font-extralight tracking-tight text-white tabular-nums"
          style={{ fontFeatureSettings: '"tnum"', fontVariantNumeric: 'tabular-nums' }}
        >
          {formatStopwatchTime(time)}
        </h1>
      </div>

      {/* Buttons */}
      <div className="w-full max-w-[340px] flex justify-between items-center mb-10">
        {/* Lap / Reset button */}
        <button
          onClick={handleLapReset}
          className="w-20 h-20 rounded-full flex items-center justify-center bg-[#1C1C1E] border border-gray-800 active:scale-90 transition-all cursor-pointer group"
        >
          <span className="text-sm font-semibold text-gray-300">
            {running ? "Lap" : "Reset"}
          </span>
        </button>

        {/* Start / Stop button */}
        <button
          onClick={handleStartStop}
          className={`w-20 h-20 rounded-full flex items-center justify-center border active:scale-90 transition-all cursor-pointer ${
            running 
              ? 'bg-red-500/20 border-red-500 text-red-400' 
              : 'bg-[#30D158]/15 border-[#30D158] text-[#30D158]'
          }`}
        >
          <span className="text-sm font-semibold">
            {running ? "Stop" : "Start"}
          </span>
        </button>
      </div>

      {/* Lap list */}
      <div className="w-full max-w-[450px] flex-1 overflow-y-auto max-h-[350px] pr-1">
        <div className="flex flex-col">
          <AnimatePresence initial={false}>
            {laps.map((lapTotalTime, index) => {
              const lapNumber = laps.length - index;
              
              // Calculate segment time (the duration of this active lap)
              const nextTime = index === laps.length - 1 ? 0 : laps[index + 1];
              const lapSegmentTime = lapTotalTime - nextTime;

              // Color classes for highlights
              let textClass = "text-white";
              if (index === fastestLapIndex) {
                textClass = "text-[#30D158] font-medium";
              } else if (index === slowestLapIndex) {
                textClass = "text-red-400 font-medium";
              }

              return (
                <motion.div
                  key={lapNumber}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex justify-between items-center py-3.5 border-b border-[#1C1C1E] font-medium"
                >
                  <span className="text-gray-400 text-sm select-none">
                    Lap {lapNumber}
                  </span>
                  <span className={`text-base tabular-nums ${textClass}`}>
                    {formatStopwatchTime(lapSegmentTime)}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {laps.length === 0 && (
          <div className="py-12 text-center text-gray-500 text-sm select-none">
            Lap split records will display here when running.
          </div>
        )}
      </div>
    </div>
  );
}
