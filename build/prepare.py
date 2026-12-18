"""Fetch pinned sample recordings and prepare 24 kHz mono PCM for bank.mjs."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen
import json
import subprocess

base = Path(__file__).resolve().parent
dest = base / 'pcm'
dest.mkdir(exist_ok=True)

def prepare(pair):
    name, url = pair
    if not name.endswith('.wav'):
        return
    out = dest / (Path(name).stem + '.raw')
    if out.exists():
        return
    with urlopen(url, timeout=60) as f:
        data = f.read()
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'pipe:0', '-t', '5',
                          '-ac', '1', '-ar', '24000', '-f', 'f32le', 'pipe:1'],
                         input=data, stdout=subprocess.PIPE, check=True).stdout
    out.write_bytes(pcm)

with ThreadPoolExecutor(4) as pool:
    list(pool.map(prepare, json.loads((base/'sources.json').read_text()).items()))
