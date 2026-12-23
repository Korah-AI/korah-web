// "45 sec" or "2 min 5 sec". Shared by the flashcard results (ap-learn.js) and
// the question results (mcq-player.js).
export function formatTime(seconds) {
  const s = Math.round(seconds), min = Math.floor(s / 60), sec = s % 60;
  if (!s) return 'under 1 sec';
  return min ? `${min} min${sec ? ` ${sec} sec` : ''}` : `${sec} sec`;
}
