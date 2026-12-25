# The Architects of Tomorrow (tarot prototype)
Static site, hosts free on GitHub Pages.
- Preview locally: `python -m http.server 8000` then open http://localhost:8000
- Card art: `images/cards/<card-id>.jpg` (or .png, update `image` in data/cards.json).
- Narration: run `python make_audio.py` once (needs OPENAI_API_KEY) to create alloy MP3s in `audio/`. Existing files are skipped, so replace any with your own voice using the same filename. Never commit your API key.
- Until audio exists, the site reads the transcript with the browser voice.
- Text lives in data/narration.json; edit it, delete the matching mp3, and re-run to regenerate.
