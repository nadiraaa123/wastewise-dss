import json

from django import template
from django.utils.safestring import mark_safe

register = template.Library()


@register.filter(name="to_json")
def to_json(value):
    """Setara `tojson` di Jinja2. Dipakai buat inject data Python (list/dict)
    jadi literal JS di dalam <script> inline, misalnya di report_history.html."""
    if value is None:
        value = []
    return mark_safe(json.dumps(value, ensure_ascii=False, default=str))
