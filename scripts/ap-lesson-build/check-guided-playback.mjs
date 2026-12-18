import assert from 'node:assert/strict';
import { narrationMode, recordingUrl, recordingTime } from '../../korah-bot/ap/js/lesson-voice.js';

const old = { url: 'audio/check.mp3', version: 'gemini', textHash: 'abc' };
const guided = { ...old, version: 'korah-guided-soft-v1' };
assert.equal(recordingUrl('./', null), null);
assert.equal(recordingUrl('./', guided), './audio/check.mp3?v=korah-guided-soft-v1-abc');
assert.notEqual(recordingUrl('./', old), recordingUrl('./', guided));
assert.equal(narrationMode([{ audio: {} }]), 'Captions');
assert.equal(narrationMode([{ audio: {}, reveal: { audio: guided } }]), 'Partial narration');
assert.equal(narrationMode([{ audio: old, reveal: { audio: guided } }]), 'Tutor narration');
assert.equal(recordingTime({ currentTime: 4, duration: 10 }, 8000), 3200);
assert.equal(recordingTime({ currentTime: 10, duration: 10 }, 8000), 7999);
assert.equal(recordingTime({ currentTime: 10, duration: 10, ended: true }, 8000), 8000);
assert.equal(recordingTime({ currentTime: 0, duration: NaN }, 8000), 0);
console.log('Guided Soft recording version, partial coverage and playback clock passed.');
