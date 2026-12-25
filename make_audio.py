#!/usr/bin/env python3
"""One-time audio builder. Creates audio/*.mp3 with OpenAI voice "alloy" from data/narration.json.
Existing files are skipped, so any you replace with your own voice are kept.
  export OPENAI_API_KEY=sk-...   (Windows: set OPENAI_API_KEY=sk-...)
  python make_audio.py"""
import json, os, urllib.request, sys
key=os.environ.get("OPENAI_API_KEY") or sys.exit("Set OPENAI_API_KEY first")
N=json.load(open("data/narration.json")); os.makedirs("audio",exist_ok=True)
todo=[(k,t) for k,t in N.items() if not os.path.exists("audio/"+k.replace("/","-")+".mp3")]
print(len(todo),"files to make")
for n,(k,t) in enumerate(todo,1):
    f="audio/"+k.replace("/","-")+".mp3"
    req=urllib.request.Request("https://api.openai.com/v1/audio/speech",data=json.dumps({"model":"tts-1","voice":"alloy","input":t}).encode(),
        headers={"Authorization":"Bearer "+key,"Content-Type":"application/json"})
    with urllib.request.urlopen(req,timeout=60) as r, open(f,"wb") as o: o.write(r.read())
    print(n,f)
