// Use recorded pauses to anchor new sentences. Interpolate the remaining word
// starts within each phrase. These are animation cues, not forced alignment.
const { spreadTiming } = require('../../korah-bot/ap/js/lesson-format.js');

function alignSpeech(words, pcm, rate = 24000) {
  const durationMs = pcm.length * 1000 / rate;
  const step = Math.round(rate / 100);
  const gaps = [];
  let first, end;
  for (let start=0; start<pcm.length; start+=step) {
    let energy = 0;
    const stop = Math.min(start+step,pcm.length);
    for (let i=start; i<stop; i++) energy += pcm[i]*pcm[i];
    if (energy < 200*200*(stop-start)) continue;
    const ms = start * 1000 / rate;
    first ??= ms;
    if (ms-end >= 160) gaps.push({from:end,to:ms});
    end = stop * 1000 / rate;
  }
  if (first === undefined) throw new Error('Silent recording');
  const timing = spreadTiming(words,durationMs,first,durationMs-end);
  const estimates = timing.wordStartsMs;
  const cuts = [0];
  for (let i=1; i<words.length; i++) if (/[.!?]$/.test(words[i-1])) cuts.push(i);
  cuts.push(words.length);
  const starts = [];
  let previous = 0, time = first;
  function append(until,stop) {
    const part=spreadTiming(words.slice(previous,until),stop-time,0,0);
    for (const t of part.wordStartsMs) starts.push(Math.round(time+t));
    previous=until;
  }
  for (let j=1; j<cuts.length-1; j++) {
    const i=cuts[j], expected=estimates[i];
    const minSpan = Math.min(expected-estimates[cuts[j-1]],(estimates[cuts[j+1]] ?? end)-expected);
    const tolerance = Math.min(1200,minSpan*.38);
    const match = gaps.filter(g=>Math.abs(g.to-expected)<tolerance &&
      g.from-time >= (i-previous)*105 && end-g.to >= (words.length-i)*105)
      .sort((a,b)=>Math.abs(a.to-expected)-Math.abs(b.to-expected))[0];
    if (!match) continue;
    append(i,match.from);
    time=match.to;
  }
  append(words.length,end);
  return {...timing, wordStartsMs:starts};
}
module.exports = { alignSpeech };
