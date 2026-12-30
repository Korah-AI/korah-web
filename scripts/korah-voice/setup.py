"""Install private runtime files under .korah-voice, outside the web root."""
import argparse
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
from urllib.request import urlopen

here = Path(__file__).resolve().parent
home = Path(os.getenv("KORAH_MODEL_DIR", here.parents[1] / ".korah-voice"))
home.mkdir(parents=True, exist_ok=True)
parser = argparse.ArgumentParser()
parser.add_argument("--cuda", action="store_true")
parser.add_argument("--verify", action="store_true")
args = parser.parse_args()
if not args.verify:
    pip = [sys.executable, "-m", "pip", "install", "--target"]
    subprocess.run(pip + [str(home / "pylib"), "numpy>=2,<3", "scipy>=1.13,<2",
                          "soundfile>=0.13,<1", "tokenizers>=0.22,<1", "onnxruntime==1.32.0"], check=True)
    if args.cuda:
        subprocess.run(pip + [str(home / "gpu"), "--no-deps", "onnxruntime-gpu==1.23.2",
                              "nvidia-cuda-runtime-cu12", "nvidia-cublas-cu12", "nvidia-cudnn-cu12",
                              "nvidia-cufft-cu12", "nvidia-curand-cu12", "nvidia-cuda-nvrtc-cu12"], check=True)

def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

for entry in (here / "weights.sha256").read_text().splitlines():
    checksum, name = entry.split()
    if "_fp16" in name and not args.cuda:
        continue
    target = home / name
    if target.exists() and digest(target) == checksum:
        continue
    if args.verify:
        raise SystemExit("Missing or invalid file: " + name)
    remote = ("onnx/" if ".onnx" in name else "") + name
    tmp = home / (name + ".download")
    with urlopen("https://huggingface.co/ResembleAI/chatterbox-turbo-ONNX/resolve/main/" + remote,
                 timeout=120) as response, tmp.open("wb") as f:
        shutil.copyfileobj(response, f)
    if digest(tmp) != checksum:
        raise SystemExit("Unexpected model checksum for " + name)
    tmp.replace(target)
if not any((home / name).is_file() for name in ("calm-lesson.wav", "korah-designed.wav")) and not Path(os.getenv("KORAH_REFERENCE", home / "ref.wav")).is_file():
    raise SystemExit("Provide the private Korah reference in " + str(home / "ref.wav"))
print("Korah model files verified")

