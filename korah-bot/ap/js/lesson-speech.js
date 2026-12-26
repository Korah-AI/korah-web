// Only for rich text (Gemini answers and choice hints). Scripted narration
// uses the author's pronunciation from parseSay instead.
export function spokenText(value) {
  return value.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}/g, ' the quantity $1 over the quantity $2 ')
    .replace(/\\sqrt\{([^{}]+)\}/g, ' square root of $1 ')
    .replace(/\\lim_\{([^{}]+)\}/g, ' the limit as $1 of ')
    .replace(/\\(?:to|rightarrow)\b|→/g, ' approaches ')
    .replace(/\\(?:cdot|times)\b|×/g, ' times ')
    .replace(/\\(?:ne|neq)\b|≠/g, ' does not equal ')
    .replace(/\\(?:infty)\b|∞/g, ' infinity ')
    .replace(/\\(?:left|right|mathrm|text|displaystyle)\b/g, ' ')
    .replace(/\^(?:\{2\}|2(?!\d))/g, ' squared ')
    .replace(/\^(?:\{3\}|3(?!\d))/g, ' cubed ')
    .replace(/\^/g, ' to the power of ')
    .replace(/=/g, ' equals ').replace(/\+/g, ' plus ')
    .replace(/−|-(?=\d)|\s-\s/g, ' minus ')
    .replace(/\bH2O\b/g, 'water').replace(/\bCO2\b/g, 'carbon dioxide')
    .replace(/\bm\/s\b/g, 'meters per second')
    .replace(/[\\$*_#§{}~`]/g, ' ')
    .replace(/\s+([.,?!])/g, '$1').replace(/\s+/g, ' ').trim();
}

export function choiceSpeech(option) {
  return spokenText(option.misconception + ' Try another option.');
}

