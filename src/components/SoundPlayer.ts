// Web Audio API Sound Synthesizer for Alarms and Timers
// Uses lazy initialization so audio contexts are only started upon user interaction.

let audioCtx: AudioContext | null = null;
let activeOscillators: { osc: OscillatorNode; gain: GainNode }[] = [];
let soundInterval: any = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const SoundPlayer = {
  playAlarmChime() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      this.stop();

      let step = 0;
      soundInterval = setInterval(() => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        // High quality dual-chime frequency (bell-like)
        osc.type = 'sine';
        // Alternating frequencies for a pleasant alarm rhythm
        const freq = step % 2 === 0 ? 880 : 1109.73; // A5 or C#6
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        // Exponential decay
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 1.2);

        activeOscillators.push({ osc, gain: gainNode });
        step++;

        // Clean up completed oscillators
        setTimeout(() => {
          activeOscillators = activeOscillators.filter(item => item.osc !== osc);
        }, 1500);

      }, 800);
    } catch (e) {
      console.warn("Audio Context playback failed", e);
    }
  },

  playTimerFinished() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      this.stop();

      let count = 0;
      soundInterval = setInterval(() => {
        if (count >= 5) { // Stop after 5 double beeps
          this.stop();
          return;
        }

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(987.77, ctx.currentTime); // B5
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1318.51, ctx.currentTime); // E6

        gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.4);
        osc2.stop(ctx.currentTime + 0.4);

        activeOscillators.push({ osc: osc1, gain: gainNode });
        count++;
      }, 500);
    } catch (e) {
      console.warn("Audio Context playback failed", e);
    }
  },

  stop() {
    if (soundInterval) {
      clearInterval(soundInterval);
      soundInterval = null;
    }
    activeOscillators.forEach(item => {
      try {
        item.osc.stop();
        item.osc.disconnect();
      } catch (err) {}
    });
    activeOscillators = [];
  }
};
