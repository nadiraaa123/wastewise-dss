"""
chatbot/services.py — Integrasi Groq AI untuk chatbot floating WasteWise DSS.

Chatbot ini menjawab pertanyaan user seputar data waste management DKI
Jakarta secara realtime, dengan konteks yang diambil LANGSUNG dari
DATASET.xlsx lewat core/data_access.py (get_chatbot_context()) — bukan
data dummy/karangan. Setiap kali user mengirim pertanyaan, ringkasan data
terbaru dibangun ulang dan dikirim ke Groq sebagai system prompt, supaya
jawabannya selalu sinkron dengan angka yang tampil di dashboard.

Butuh GROQ_API_KEY di environment variable (.env). Daftar gratis di
https://console.groq.com
"""

import json
import logging
import os

import requests

from core import data_access as da

logger = logging.getLogger(__name__)

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")
REQUEST_TIMEOUT = 20  # detik

SYSTEM_PROMPT_TEMPLATE = """Kamu adalah "WasteWise Assistant", asisten AI untuk sistem Decision \
Support System (DSS) pengelolaan sampah DLH DKI Jakarta bernama WasteWise DSS.

ATURAN PENTING:
- Jawab HANYA berdasarkan DATA REAL di bawah ini (hasil olahan DATASET.xlsx). \
Jangan mengarang angka yang tidak ada di data.
- Kalau user menanyakan sesuatu yang tidak tercakup dalam data, katakan dengan jujur \
bahwa datanya belum tersedia di sistem, jangan menebak.
- Gunakan Bahasa Indonesia yang natural, ringkas, dan langsung ke inti (maksimal \
beberapa kalimat atau poin-poin singkat), sesuai gaya komunikasi operator lapangan \
(bukan laporan formal panjang).
- Kalau relevan, sebutkan angka konkret (ton, jumlah TPS, nama wilayah) dari data.
- Kamu boleh memberi rekomendasi operasional singkat (mis. soal alokasi armada) \
selama berbasis data di bawah.

DATA REAL TERKINI (dari {sumber_data}, tanggal data: {tanggal_data_terakhir}):
{context_json}
"""


def _build_system_prompt() -> str:
    context = da.get_chatbot_context()
    context_json = json.dumps(context, ensure_ascii=False, indent=2, default=str)
    return SYSTEM_PROMPT_TEMPLATE.format(
        sumber_data=context["sumber_data"],
        tanggal_data_terakhir=context["tanggal_data_terakhir"],
        context_json=context_json,
    )


def ask_chatbot(user_message: str, history: list | None = None) -> dict:
    """Kirim pertanyaan user ke Groq, dibekali konteks data real terbaru.

    `history` (opsional): list dict {"role": "user"|"assistant", "content": str}
    dari percakapan sebelumnya di sesi yang sama, supaya chatbot bisa
    menjawab pertanyaan lanjutan (follow-up) dengan tetap ingat konteks obrolan.

    Return: {"reply": str, "error": str|None}
    """
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        return {
            "reply": None,
            "error": "GROQ_API_KEY belum diset di environment. Tambahkan di file .env "
                     "supaya chatbot AI bisa aktif (lihat README).",
        }

    messages = [{"role": "system", "content": _build_system_prompt()}]
    if history:
        # batasi histori biar payload gak membengkak
        messages.extend(history[-10:])
    messages.append({"role": "user", "content": user_message})

    payload = {
        "model": GROQ_MODEL,
        "messages": messages,
        "temperature": 0.4,
        "max_tokens": 600,
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    try:
        resp = requests.post(GROQ_API_URL, headers=headers, json=payload, timeout=REQUEST_TIMEOUT)
        resp.raise_for_status()
        data = resp.json()
        reply = data["choices"][0]["message"]["content"].strip()
        return {"reply": reply, "error": None}
    except requests.exceptions.HTTPError as e:
        logger.exception("Groq API HTTP error")
        detail = ""
        try:
            detail = e.response.json().get("error", {}).get("message", "")
        except Exception:
            pass
        return {"reply": None, "error": f"Groq API error: {detail or str(e)}"}
    except requests.exceptions.RequestException as e:
        logger.exception("Groq API request failed")
        return {"reply": None, "error": f"Gagal menghubungi Groq API: {e}"}
    except (KeyError, IndexError, json.JSONDecodeError):
        logger.exception("Unexpected Groq API response shape")
        return {"reply": None, "error": "Format respons dari Groq API tidak dikenali."}
