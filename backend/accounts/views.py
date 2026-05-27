import json
import logging

from django.contrib.auth import authenticate, login, logout
from django.http import HttpResponse, JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .rate_limit import check_login_rate_limit, clear_login_rate_limit
from .serializers import LoginSerializer, serialize_user


application_logger = logging.getLogger("api.application")


@require_POST
@csrf_protect
def login_view(request):
    payload = _json_payload(request)
    serializer = LoginSerializer(data=payload)
    if not serializer.is_valid():
        return _validation_error(serializer.errors)

    email = serializer.validated_data["email"]
    password = serializer.validated_data["password"]

    if not check_login_rate_limit(request, email):
        application_logger.warning("login rate_limited email=%s", email)
        return _error("RATE_LIMITED", "時間をおいて再度お試しください", status=429)

    user = authenticate(request, email=email, password=password)
    if user is None:
        application_logger.warning("login failed email=%s", email)
        return _error("INVALID_CREDENTIALS", "メールアドレスまたはパスワードが違います", status=401)

    login(request, user)
    clear_login_rate_limit(request, email)
    application_logger.info("login succeeded user_id=%s", user.id)
    return JsonResponse({"user": serialize_user(user)})


@require_POST
@csrf_protect
def logout_view(request):
    if not request.user.is_authenticated:
        return _error("UNAUTHENTICATED", "ログインしてください", status=401)

    user_id = request.user.id
    logout(request)
    application_logger.info("logout succeeded user_id=%s", user_id)
    return HttpResponse(status=204)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me_view(request):
    return Response({"user": serialize_user(request.user)})


@ensure_csrf_cookie
@require_GET
def csrf_view(request):
    return JsonResponse({"csrfToken": get_token(request)})


def _json_payload(request):
    if not request.body:
        return {}
    try:
        return json.loads(request.body.decode("utf-8"))
    except json.JSONDecodeError:
        return {}


def _validation_error(errors):
    return JsonResponse(
        {
            "code": "VALIDATION_ERROR",
            "message": "入力内容を確認してください",
            "details": {str(field): [str(message) for message in messages] for field, messages in errors.items()},
        },
        status=400,
    )


def _error(code, message, status):
    return JsonResponse(
        {
            "code": code,
            "message": message,
        },
        status=status,
    )
