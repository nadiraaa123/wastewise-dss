import json

from django.http import JsonResponse
from django.views.decorators.http import require_POST

from chatbot.services import ask_chatbot


@require_POST
def chat_api(request):
    """POST /api/chatbot/
    Body: {"message": "...", "history": [{"role": "user"/"assistant", "content": "..."}]}
    Response: {"reply": "...", "error": null}
    """
    try:
        body = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"reply": None, "error": "Body request tidak valid (bukan JSON)."}, status=400)

    message = (body.get("message") or "").strip()
    history = body.get("history") or []

    if not message:
        return JsonResponse({"reply": None, "error": "Pertanyaan tidak boleh kosong."}, status=400)
    if len(message) > 2000:
        return JsonResponse({"reply": None, "error": "Pertanyaan terlalu panjang (maks 2000 karakter)."}, status=400)

    # sanitasi minimal history biar cuma role/content valid yang diteruskan
    clean_history = [
        {"role": h.get("role"), "content": h.get("content")}
        for h in history
        if isinstance(h, dict) and h.get("role") in ("user", "assistant") and h.get("content")
    ]

    result = ask_chatbot(message, history=clean_history)
    status = 200 if result["reply"] else 503
    return JsonResponse(result, status=status)
