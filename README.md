# The Architects of Tomorrow (tarot prototype)
Static site, hosts free on GitHub Pages.
- Preview locally: `python -m http.server 8000` then open http://localhost:8000
- Card art: `images/cards/<card-id>.jpg` (or .png, update `image` in data/cards.json).
- Narration: MP3s for the 56 suit cards and spread positions are in `audio/`, read by Google's Gemini voice Gacrux. Card animations are in `video/`.
- Cards without audio (currently the Major Arcana) are read by the browser voice.
- Text lives in data/narration.json; edit it, delete the matching mp3, and re-run to regenerate.
