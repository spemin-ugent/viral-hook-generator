from __future__ import annotations

import os
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder="public", static_url_path="/viral-hook-generator")
CORS(app)

api_key = os.getenv("OPENAI_API_KEY")
model = os.getenv("OPENAI_MODEL", "gpt-4o")

client = OpenAI(api_key=api_key) if api_key else None

@app.get("/viral-hook-generator/")
def index():
    return send_from_directory("public", "index.html")

@app.post("/viral-hook-generator/api/generate")
def generate():
    data = request.get_json(silent=True) or {}

    topic = (data.get("topic") or "").strip()
    platform = (data.get("platform") or "TikTok").strip()
    audience = (data.get("audience") or "").strip()
    language = (data.get("language") or "English").strip() or "English"

    if not api_key or client is None:
        return jsonify({"error": "OpenAI API key is not configured."}), 500

    if not topic:
        return jsonify({"error": "Topic is required."}), 400

    prompt = (
        f"Generate 5-10 viral hook ideas for {platform}.\n\n"
        f"Topic: {topic}\n"
        f"Audience Niche: {audience}\n"
        f"Language: {language}\n\n"
        "Rules:\n"
        "- Each hook should be an attention-grabbing opening line.\n"
        "- They should be designed to stop the scroll.\n"
        "- Provide a variety of styles (e.g., curiosity, educational, controversial, listicle).\n"
        "- Return ONLY a numbered list of hooks."
    )

    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a social media copywriter specializing in viral hooks."},
                {"role": "user", "content": prompt}
            ]
        )
        text = response.choices[0].message.content.strip() if response.choices else ""
        if not text:
            return jsonify({"error": "No hooks returned from model."}), 500
        
        # Split text into a list if it's numbered
        hooks = [line.strip().lstrip('0123456789. ').strip() for line in text.split('\n') if line.strip()]
        
        return jsonify({"hooks": hooks})
    except Exception as exc:
        return jsonify({"error": str(exc) or "Unexpected error."}), 500

if __name__ == "__main__":
    port = int(os.getenv("PORT", "3004"))
    app.run(host="0.0.0.0", port=port)
