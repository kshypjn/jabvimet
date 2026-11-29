"""Generate the invite's background music with Lyria 3.5 (Google AI Studio / Gemini API) from one structured prompt.

Key: GEMINI_API_KEY=... in .env.local (project root, never committed).
Run:  .venv/bin/python scripts/make_music_lyria3.py [--model models/lyria-3.5] [--take N]
Writes scripts/out/music_<take>.<ext>; copy the one you like to public/music.m4a (the script converts it).
"""
import mimetypes, subprocess, sys
from pathlib import Path
from google import genai
from google.genai import types

sys.path.insert(0, str(Path(__file__).parent))
from make_music import load_key  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'scripts' / 'out'

PROMPT = """A 3-minute instrumental Indian wedding suite that moves through eight celebrations in order, about 20 seconds each, with smooth transitions and one recurring shehnai motif that ties it together.
1) Vinayak Poojan: devotional morning, temple bells, tanpura, gentle sitar.
2) Nikasi: Rajasthani folk, dhol and shehnai, a proud, emotional send-off from home.
3) Kalyanam Kondattam: South Indian nadaswaram and thavil, veena flourishes, bright and festive.
4) Mama Ka Pyaar: warm Marwari folk with dholak and hand claps, playful and loving.
5) Sangeet: upbeat Bollywood dance groove with dhol and strings.
6) Baraat: brass band and dhol, energetic bhangra procession.
7) Shaadi: slows down, sacred and emotional, santoor, soft strings, gentle bells for the pheras.
8) Reception: elegant evening piano and strings with light tabla.
End by returning to the opening shehnai theme and fading out so it loops cleanly.
Instrumental only, no vocals. Warm, joyful, premium, cinematic, not too loud."""


def main():
    model = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'models/lyria-3.5'
    take = sys.argv[sys.argv.index('--take') + 1] if '--take' in sys.argv else '1'
    client = genai.Client(api_key=load_key())
    print(f'Generating with {model} (take {take})…', flush=True)
    try:
        resp = client.models.generate_content(model=model, contents=PROMPT)
    except Exception as e:
        print('plain call failed, retrying with AUDIO modality:', str(e)[:200])
        resp = client.models.generate_content(model=model, contents=PROMPT, config=types.GenerateContentConfig(response_modalities=['AUDIO']))
    OUT.mkdir(parents=True, exist_ok=True)
    saved = []
    for cand in resp.candidates or []:
        for i, part in enumerate(cand.content.parts or []):
            if part.inline_data and part.inline_data.data:
                mt = part.inline_data.mime_type or 'audio/mpeg'
                ext = mimetypes.guess_extension(mt) or '.bin'
                if mt in ('audio/wav', 'audio/x-wav', 'audio/l16'): ext = '.wav'
                f = OUT / f'music_{take}_{i}{ext}'
                f.write_bytes(part.inline_data.data)
                saved.append((f, mt))
            elif part.text:
                print('text:', part.text[:400])
    for f, mt in saved:
        print(f'saved {f} ({mt}, {f.stat().st_size / 1e6:.2f} MB)')
        dur = subprocess.run(['afinfo', str(f)], capture_output=True, text=True).stdout
        for line in dur.splitlines():
            if 'estimated duration' in line or 'Data format' in line: print('  ', line.strip())
    if not saved:
        print('No audio returned.', resp.prompt_feedback if hasattr(resp, 'prompt_feedback') else '')


if __name__ == '__main__':
    main()
