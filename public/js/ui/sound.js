// Local synthesis. Only create or unlock an audio context on a user gesture.
const preferences = {
  effects: localStorage.getItem('audio:effects') !== 'off',
  music: localStorage.getItem('audio:music') === 'on',
};
let ctx, timer, step = 0;
const playing = new Map();
function note(hz, duration, volume, channel, wave = 'sine', offset = 0) {
  if (!ctx || ctx.state !== 'running' || !preferences[channel] || document.hidden) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + offset;
  osc.type = wave;
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + Math.min(.035, duration / 6));
  gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.onended = () => {
    playing.delete(osc);
    gain.disconnect();
  };
  playing.set(osc, channel);
  osc.start(t);
  osc.stop(t + duration + .01);
}
function stop(channel) {
  if (!channel || channel === 'music') {
    clearInterval(timer);
    timer = undefined;
  }
  for (const [osc, type] of playing) {
    if (!channel || channel === type) osc.stop();
  }
}
function music() {
  if (timer || !preferences.music || document.hidden || ctx?.state !== 'running') return;
  const bass = [146.83, 116.54, 174.61, 130.81];
  const melody = [62, 65, 69, 72, 69, 65, 64, 0, 62, 65, 70, 74, 72, 69, 65, 0,
    65, 69, 72, 76, 74, 72, 69, 0, 67, 64, 60, 64, 67, 72, 64, 0];
  const beat = () => {
    if (step % 4 === 0) {
      const root = bass[Math.floor(step / 8)];
      note(root, 1.78, .036, 'music', 'triangle');
      note(root * 1.5, 1.45, .018, 'music', 'sine', .08);
    }
    const pitch = melody[step];
    if (pitch) note(440 * 2 ** ((pitch - 69) / 12), 1.1, .027, 'music');
    step = (step + 1) % melody.length;
  };
  beat();
  timer = setInterval(beat, 425);
}
function unlock() {
  if (!window.AudioContext || (!preferences.music && !preferences.effects)) return;
  try {
    ctx ||= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().then(music).catch(() => {});
    else music();
  } catch { /* Continue playing on devices without audio. */ }
}
export function sound(event) {
  if (!preferences.effects) return;
  const chime = (notes, duration, gain) => notes.forEach((hz, i) =>
    note(hz, duration, gain, 'effects', 'triangle', i * .09));
  if (event === 'win') chime([392, 494, 587, 784], .52, .085);
  else if (event === 'lose') chime([294, 220, 196], .45, .05);
  else if (event === 'pull') chime([523, 659, 784, 1047], .6, .06);
  else if (event === 'heal') chime([659, 988], .25, .042);
  else if (event === 'skill') chime([330, 494], .22, .05);
  else if (event === 'hit') chime([105, 68], .12, .09);
  else note(610, .065, .04, 'effects');
}
export function toggleSound(key) {
  if (!Object.hasOwn(preferences, key)) return;
  preferences[key] = !preferences[key];
  localStorage.setItem('audio:' + key, preferences[key] ? 'on' : 'off');
  if (!preferences[key]) stop(key);
  else {
    unlock();
    sound('tap');
  }
}
export const enabled = key => preferences[key];
document.addEventListener('click', event => {
  unlock();
  if (event.target.closest('button, a') && !event.target.closest('[data-do="sound"]')) sound('tap');
}, true);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
  else if (ctx) music();
});
window.addEventListener('pagehide', () => stop());
