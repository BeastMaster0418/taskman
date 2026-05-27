from django.conf import settings
from django.core.cache import cache


def check_login_rate_limit(request, email):
    limit = settings.LOGIN_RATE_LIMIT_ATTEMPTS
    window_seconds = settings.LOGIN_RATE_LIMIT_WINDOW_SECONDS
    key = _login_rate_limit_key(request, email)

    attempts = cache.get(key, 0)
    if attempts >= limit:
        return False

    cache.set(key, attempts + 1, window_seconds)
    return True


def clear_login_rate_limit(request, email):
    cache.delete(_login_rate_limit_key(request, email))


def _login_rate_limit_key(request, email):
    address = request.META.get("HTTP_X_FORWARDED_FOR", request.META.get("REMOTE_ADDR", "unknown"))
    client_ip = address.split(",")[0].strip()
    normalized_email = (email or "").strip().lower()
    return f"auth:login:{client_ip}:{normalized_email}"
