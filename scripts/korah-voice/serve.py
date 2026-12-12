"""Private Korah worker. Only trusted, server-selected scripts go to disk."""
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock
import hashlib
import hmac
import json
import os
import secrets
import time
from engine import HOME, Korah

TOKEN = os.getenv("KORAH_VOICE_TOKEN")
CACHE = HOME / "scripted"
pool = ThreadPoolExecutor(max_workers=1)
lock = Lock()
jobs = {}


def generate(text, file):
    if file and file.exists():
        return file.read_bytes()
    start = time.monotonic()
    wav = voice.wav(text)
    if file:
        CACHE.mkdir(exist_ok=True)
        tmp = file.with_suffix(".tmp")
        tmp.write_bytes(wav)
        tmp.replace(file)
    print("Generated", len(wav), "bytes in", round(time.monotonic()-start, 2), "s", flush=True)
    return wav


def submit(text, scripted):
    key = hashlib.sha256((voice.version + "\n" + text).encode()).hexdigest()
    file = CACHE / (key + ".wav") if scripted else None
    with lock:
        now = time.monotonic()
        for token, (old_file, task, stamp) in list(jobs.items()):
            if task.done() and now - stamp > 180:
                del jobs[token]
            elif file and file == old_file and not task.done():
                return token, task
        if sum(not item[1].done() for item in jobs.values()) >= 4:
            return None, None
        token = secrets.token_hex(24)
        task = pool.submit(generate, text, file)
        jobs[token] = (file, task, now)
        return token, task


class Handler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(15)

    def reply(self, status, data=b"", kind="text/plain"):
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/health":
            return self.reply(200, voice.version.encode())
        self.reply(404)

    def do_POST(self):
        if self.path != "/speak":
            return self.reply(404)
        if TOKEN and not hmac.compare_digest(self.headers.get("Authorization", ""), "Bearer " + TOKEN):
            return self.reply(401)
        if self.headers.get_content_type() != "application/json" or self.headers.get("Origin"):
            return self.reply(403)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 8192:
                return self.reply(413)
            body = json.loads(self.rfile.read(size))
            if "job" in body:
                token = body["job"]
                with lock:
                    file, task, _ = jobs[token]
                    jobs[token] = (file, task, time.monotonic())
            else:
                text = body["text"]
                if not isinstance(text, str) or not text.strip() or len(text) > 1400:
                    return self.reply(400)
                token, task = submit(text, body.get("scripted") is True)
                if not task:
                    return self.reply(503)
        except (KeyError, TypeError, ValueError):
            return self.reply(400)
        try:
            wav = task.result(timeout=8)
        except TimeoutError:
            return self.reply(202, token.encode())
        except Exception as exc:
            print("Synthesis failed", type(exc).__name__, flush=True)
            return self.reply(500)
        with lock:
            jobs.pop(token, None)
        self.reply(200, wav, "audio/wav")


if __name__ == "__main__":
    host = os.getenv("KORAH_BIND", "127.0.0.1")
    if host != "127.0.0.1" and not TOKEN:
        raise SystemExit("Set KORAH_VOICE_TOKEN before binding outside loopback")
    server = ThreadingHTTPServer((host, int(os.getenv("KORAH_PORT", "43171"))), Handler)
    voice = Korah()
    if os.getenv("KORAH_WARMUP", "1") == "1":
        pool.submit(voice.wav, "Let's think about that.")
    server.serve_forever()

