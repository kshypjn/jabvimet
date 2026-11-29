"""Generate the invite's background music with Lyria RealTime (Google AI Studio / Gemini API).

The track walks through the eight functions in order, blending smoothly from one section to the next,
then fades out so it loops. Output: public/music.m4a (AAC) + scripts/out/music.wav.

Key: put GEMINI_API_KEY=... in .env.local at the project root (never committed).
Run:  .venv/bin/python scripts/make_music.py            (add --list to just list available Lyria models)
"""
import array, asyncio, os, subprocess, sys, wave
from pathlib import Path

from google import genai
from google.genai import types

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / 'scripts' / 'out'
RATE, CH = 48000, 2

BASE = 'Instrumental Indian wedding music, warm cinematic fusion, recurring gentle shehnai melody, premium and joyful, no vocals'
SECTIONS = [  # (name, prompt, seconds, density, brightness)
    ('Vinayak Poojan', 'Devotional morning puja, temple bells, tanpura drone, soft sitar and bansuri, auspicious and calm', 24, 0.25, 0.45),
    ('Nikasi', 'Rajasthani folk, dhol groove, shehnai and algoza, proud emotional send-off from home', 22, 0.5, 0.55),
    ('Kalyanam Kondattam', 'South Indian wedding, nadaswaram and thavil, veena flourishes, bright and festive', 22, 0.6, 0.65),
    ('Mama Ka Pyaar', 'Warm Marwari folk, dholak and hand claps, playful and affectionate', 22, 0.5, 0.6),
    ('Sangeet', 'Upbeat Bollywood dance groove, dhol and claps, string stabs, party energy', 22, 0.75, 0.75),
    ('Baraat', 'Indian brass band with dhol, energetic bhangra procession, triumphant trumpets', 22, 0.85, 0.75),
    ('Shaadi', 'Sacred and emotional wedding pheras, slow santoor and sitar, soft strings, gentle bells', 26, 0.3, 0.45),
    ('Reception', 'Elegant evening, romantic piano and strings with light tabla, classy and warm', 24, 0.4, 0.5),
]
BLEND = 5  # seconds of crossfade between section prompts


def load_key():
    env = ROOT / '.env.local'
    if env.exists():
        for line in env.read_text().splitlines():
            if line.strip().startswith(('GEMINI_API_KEY=', 'GOOGLE_API_KEY=')):
                return line.split('=', 1)[1].strip().strip('"\'')
    return os.environ.get('GEMINI_API_KEY') or os.environ.get('GOOGLE_API_KEY')


async def generate(client):
    pcm = bytearray()
    total = sum(s[2] for s in SECTIONS)
    target_bytes = total * RATE * CH * 2
    done = asyncio.Event()

    async with client.aio.live.music.connect(model='models/lyria-realtime-exp') as session:
        async def receive():
            async for msg in session.receive():
                sc = msg.server_content
                if sc and sc.audio_chunks:
                    for ch in sc.audio_chunks:
                        pcm.extend(ch.data)
                    if len(pcm) >= target_bytes:
                        done.set(); return

        def prompts(cur, nxt=None, t=0.0):
            p = [types.WeightedPrompt(text=BASE, weight=0.6), types.WeightedPrompt(text=cur, weight=1.0 - t)]
            if nxt and t > 0:
                p.append(types.WeightedPrompt(text=nxt, weight=t))
            return [x for x in p if x.weight > 0.001]

        name, text, secs, dens, bri = SECTIONS[0]
        await session.set_weighted_prompts(prompts=prompts(text))
        await session.set_music_generation_config(config=types.LiveMusicGenerationConfig(bpm=96, temperature=1.0, guidance=4.0, density=dens, brightness=bri))
        await session.play()
        rx = asyncio.create_task(receive())

        def seconds_out():
            return len(pcm) / (RATE * CH * 2)

        start_at = 0.0
        for i, (name, text, secs, dens, bri) in enumerate(SECTIONS):
            print(f'  ▶ {name}', flush=True)
            await session.set_music_generation_config(config=types.LiveMusicGenerationConfig(bpm=96, temperature=1.0, guidance=4.0, density=dens, brightness=bri))
            end_at = start_at + secs
            nxt = SECTIONS[i + 1][1] if i + 1 < len(SECTIONS) else None
            # hold the section, then blend into the next one in small steps
            while seconds_out() < end_at - BLEND and not done.is_set():
                await asyncio.sleep(0.25)
            if nxt:
                steps = 10
                for k in range(1, steps + 1):
                    await session.set_weighted_prompts(prompts=prompts(text, nxt, k / steps))
                    target = end_at - BLEND + BLEND * k / steps
                    while seconds_out() < target and not done.is_set():
                        await asyncio.sleep(0.1)
            start_at = end_at
        await done.wait()
        rx.cancel()
        await session.stop()
    return bytes(pcm[:target_bytes])


def fade(pcm: bytes, fade_in=2.0, fade_out=6.0) -> bytes:
    a = array.array('h'); a.frombytes(pcm)
    n = len(a) // CH
    fi, fo = int(fade_in * RATE), int(fade_out * RATE)
    for i in range(min(fi, n)):
        g = i / fi
        for c in range(CH): a[i * CH + c] = int(a[i * CH + c] * g)
    for i in range(max(0, n - fo), n):
        g = (n - i) / fo
        for c in range(CH): a[i * CH + c] = int(a[i * CH + c] * g * g)
    return a.tobytes()


def main():
    key = load_key()
    if not key:
        sys.exit('No key found. Add GEMINI_API_KEY=... to .env.local in the project folder.')
    client = genai.Client(api_key=key, http_options={'api_version': 'v1alpha'})
    if '--list' in sys.argv:
        for m in client.models.list():
            if 'lyria' in m.name.lower(): print(m.name)
        return
    print(f'Generating {sum(s[2] for s in SECTIONS)}s with Lyria RealTime (streams in roughly real time)…')
    pcm = asyncio.run(generate(client))
    pcm = fade(pcm)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    wav = OUT_DIR / 'music.wav'
    with wave.open(str(wav), 'wb') as w:
        w.setnchannels(CH); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm)
    m4a = ROOT / 'public' / 'music.m4a'
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '128000', str(wav), str(m4a)], check=True)
    print(f'Wrote {wav} and {m4a} ({m4a.stat().st_size / 1e6:.1f} MB)')


if __name__ == '__main__':
    main()
