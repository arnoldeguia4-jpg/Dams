# python3 gemini_image.py OUT.png "prompt" [ref1.jpg ref2.jpg ...] [--model M] [--aspect 9:16]
# Generates one image with the Google Gemini API (generateContent with IMAGE output), passing reference photos inline
# so the characters keep their faces. The API key is injected by the session proxy as x-goog-api-key (Network secret
# for generativelanguage.googleapis.com), so no key lives here; a dummy header is sent and replaced.
# Prints the model's text reply too (it explains refusals). Exit 2 when no image came back.
import sys, json, base64, mimetypes, urllib.request, urllib.error, os
args = [a for a in sys.argv[1:]]
def opt(name, default):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
model = opt('--model', os.environ.get('GEMINI_IMAGE_MODEL', 'gemini-2.5-flash-image'))
aspect = opt('--aspect', '9:16')
out, prompt, refs = args[0], args[1], args[2:]
parts = []
for r in refs:
    mt = mimetypes.guess_type(r)[0] or 'image/jpeg'
    parts.append({'inline_data': {'mime_type': mt, 'data': base64.b64encode(open(r, 'rb').read()).decode()}})
parts.append({'text': prompt})
body = {'contents': [{'role': 'user', 'parts': parts}],
        'generationConfig': {'responseModalities': ['TEXT', 'IMAGE'], 'imageConfig': {'aspectRatio': aspect}}}
req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                             data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': 'dummy'})
try:
    resp = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    print('HTTP', e.code, e.read().decode()[:600]); sys.exit(1)
got = False
for c in resp.get('candidates', []):
    for p in c.get('content', {}).get('parts', []):
        d = p.get('inlineData') or p.get('inline_data')
        if d and not got:
            open(out, 'wb').write(base64.b64decode(d['data'])); got = True
        elif p.get('text'): print('model:', p['text'][:400])
    if c.get('finishReason') not in (None, 'STOP'): print('finishReason:', c.get('finishReason'))
if 'promptFeedback' in resp: print('promptFeedback:', resp['promptFeedback'])
print(f'-> {out}' if got else 'NO IMAGE'); sys.exit(0 if got else 2)
