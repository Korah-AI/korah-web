# Korah voice

Korah is the approved Theo audition. Use its existing saved voice ID for new narration and live responses. The private record is in .korah-voice/tutors/Korah.json. The public sample is ap-media/voice-auditions/Korah-web.wav. The original audition label remains in the comparison archive.

Legacy narration runs Resemble AI's [Chatterbox Turbo ONNX model](https://huggingface.co/ResembleAI/chatterbox-turbo-ONNX) with a private 24 kHz voice reference. The reference and weights are local. The audition in `ap-media/voice-auditions/Korah.wav` includes manual editing. New speech has automatic cleanup, loudness control, pause trimming and phrasing, so individual takes vary.

## Gemini voice for student replies

New scripted MP3s and encouragement clips use the same Gemini voice and delivery settings as live replies. Generation incurs a one-time charge per clip. Playback is static. For the live site set GEMINI_API_KEY and KORAH_GEMINI_VOICE_ID in the **server** environment using the same Google project. The current values are stored in the ignored korah-bot/.env.local file. Restart the server after configuration. Avoid serving that file through a static development server. No local worker URL is needed in production when all scripts are packaged.

With KORAH_GEMINI_VOICE_ID configured, the default for audible ask and grade_check replies is one Gemini speech call after the text response. The server adjusts pitch, speech level, tonal balance and existing pauses against the selected calculus recording. This is an approximation. The local reference stays private. Replays, muted replies and saved narration make no paid speech calls.

KORAH_REPLY_ENGINE=local prefers the private worker and falls back to the stored web voice if configured. Without a voice ID, development uses the worker unless KORAH_REPLY_ENGINE=gemini is set. Use --local on the script builder to explicitly select the legacy worker.

To try the API locally, run node scripts/ap-lesson-build/preview-live.mjs from the repository root with the worker running. Open http://127.0.0.1:8093/ap/_lesson-test.html?course=ap-biology&lesson=1-1-water-and-hydrogen-bonding . Real questions and written grades use Gemini tokens.

Run node scripts/ap-lesson-build/check-gemini-routing.mjs to test the billing boundaries offline. The separate check-gemini-live.mjs command sends a real question supplied as its first argument and uses tokens. Add --grade for a sample open-check submission instead. Never use actual student data in test files.

The voice has already been created. On a new Google project only, node scripts/korah-voice/design-gemini.mjs provisions a prompted voice and saves its ID and WAV sample. The command requires a paid project key. Retrieve the current voice from Google AI Studio before attempting to recreate it.

Unit 1 uses the calm Korah reference in `.korah-voice/calm-lesson.wav`, an 8.55-second mono clip at 24 kHz. Keep it outside the web root when moving computers. An explicit KORAH_REFERENCE takes precedence. Otherwise the worker tries calm-lesson.wav, korah-designed.wav and ref.wav in that order. The local model and Gemini have slightly different pacing. This project does not upload reference recordings to Google.

## Run locally

From the repository root on the configured Windows laptop, run the following command in PowerShell. Keep the process running during narration.

```powershell
./scripts/korah-voice/start.ps1
```

The worker listens on loopback port 43171. Check `http://127.0.0.1:43171/health` for the loaded profile ID. It warms up on startup. The first generation can take several minutes on a cold GPU. The next requests share the loaded model. Start only one worker per port. Ctrl+C stops a foreground worker.

The AP lesson API connects to that address by default outside Vercel. For a local server setting VERCEL, explicitly set KORAH_VOICE_URL to the loopback URL. Use the existing application server for /api/ap/lesson. A static web server alone plays the saved clips but cannot generate replies. The Gemini API key stays on the server.

## Generate or verify clips

Use Node 24 with the root npm dependencies installed. The default Gemini builder needs no worker. The first three commands can incur Gemini charges.

```sh
node scripts/ap-lesson-build/voice.cjs ap-biology 1-1-water-and-hydrogen-bonding
node scripts/ap-lesson-build/voice.cjs ap-biology 1-2-elements-of-life --part=hook
node scripts/ap-lesson-build/voice.cjs ap-biology
node scripts/ap-lesson-build/check-voice.mjs
node scripts/ap-lesson-build/check-korah-live.mjs
node scripts/ap-lesson-build/check-layout.cjs
```

The compiler reads authored sources and saves MP3s and metadata alongside each published lesson. It writes progress after each clip and skips unchanged recordings on restart. Avoid concurrent builds of the same course. Check the audio by ear before publishing, especially formulas, letter names and tables. Word timings are estimates fitted to actual audio duration.

The player uses static MP3s first. For a missing segment or choice hint, the API resolves its ID from the lesson JSON and the worker saves a reusable WAV in the private scripted cache. Run the builder to package the cached speech as static MP3 files. Existing MP3s with unchanged script text are preserved. Use --force only for an intentional re-recording. Rebuilding from cached WAV files is free. Only uncached scripts generate new speech. Set KORAH_CACHE_ONLY=1 to reject any cache miss. The legacy worker cache is used only with --local.

In local fallback mode, fresh text is split into phrases. The browser prepares the next reply chunk while the current one plays. Generated feedback is held in memory and excluded from the disk cache. The worker processes one synthesis at a time with up to four outstanding tasks. An unfinished job returns a random ticket after eight seconds. Subsequent requests retrieve the result from that worker. Canceled playback stops browser polling. A synthesis already running can still finish. Keep one worker instance or use sticky routing. Text and captions remain available on failure.

## Recreate the worker

Use Python 3.12. The tested OS is Windows. The legacy fallback reference is at `.korah-voice/ref.wav` when moving machines. It is a mono 24 kHz WAV excerpt of the supplied lesson recording, starting at 13.77 seconds and lasting 11.9 seconds, with high-pass filtering at 95 Hz and low-pass filtering at 10500 Hz. Keep it outside the web root. KORAH_REFERENCE can point to a different authorized reference. KORAH_MODEL_DIR overrides the runtime directory.

```sh
python scripts/korah-voice/setup.py --cuda
python scripts/korah-voice/setup.py --cuda --verify
python scripts/korah-voice/serve.py
```

Omit --cuda on CPU-only machines. Set KORAH_DEVICE=cpu to force CPU inference. The installer verifies SHA-256 checksums before using downloaded weights. The voice model requires several gigabytes of disk and memory. The installer does not acquire the private voice reference.

## Optional remote worker hosting

The Python model runs separately from the Vercel web functions. Serve the worker behind an authenticated HTTPS reverse proxy. Keep loopback binding for a proxy on the same host. For private network binding, set KORAH_BIND and KORAH_VOICE_TOKEN. Use a strong private token on both services. Configure KORAH_VOICE_URL with the worker's HTTPS origin and KORAH_VOICE_TOKEN in the web server environment. Do not put either in client JavaScript. Keep the model directory on persistent storage. Protect the student-facing synthesis route with your production access controls and usage limits before opening it to public traffic. The local worker and private weights are excluded from Git. Deploy published MP3s together with their compiled JSON.

## Reusable Gemini tutor auditions

Rowan, Eli, Miles, Theo and Reed each have a private record in .korah-voice/tutors. Keep those records outside the website. The comparison is ap-media/voice-auditions/Tutors/Compare.html. Replay the saved examples without calling Gemini. To preview a named profile, set KORAH_PREVIEW_TUTOR in the local server environment before launching preview-live.mjs. For production, use the chosen record's id as KORAH_GEMINI_VOICE_ID in the same Gemini project. Never provision voices as part of serving a student request.

Use a conversational indoor voice with clear, soft consonants. Connect words within each thought, allow a quiet natural breath between ideas and give the learner about half a second to absorb an observation. Leave more room after a question. Acknowledge the exact reasoning that worked. When a student is stuck, slow down, name one familiar starting point and give them one small next step. Avoid forced breathing, stage directions, generic praise and credit for incorrect answers.

## Biology voice migration

Run `node scripts/ap-lesson-build/stage-biology.mjs` to count remaining clips without using Gemini. The private cache is keyed by voice and spoken text. Keep it on the machine running the migration. The pending revisions in scripts/ap-lesson-build/pending-biology.json stay separate until their audio is ready so that the existing narration and captions agree.

After the daily quota refreshes, `node scripts/ap-lesson-build/stage-biology.mjs --render` generates only missing recordings and stops on a daily limit. Use `node scripts/ap-lesson-build/stage-biology.mjs --package` once all requests are cached to apply the remaining scripts, rebuild the MP3s and check their timings. The packaging step disables paid speech calls. Use `node scripts/ap-lesson-build/check-voice.mjs --migration` while both profiles are present and `--all-recorded` once the migration is complete.
