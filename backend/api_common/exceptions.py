from collections.abc import Mapping, Sequence

from django.http import Http404
from rest_framework import exceptions, status
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


ERROR_MESSAGES = {
    "VALIDATION_ERROR": "入力内容を確認してください",
    "UNAUTHENTICATED": "ログインしてください",
    "FORBIDDEN": "権限がありません",
    "NOT_FOUND": "対象が見つかりません",
    "METHOD_NOT_ALLOWED": "許可されていない操作です",
    "INVALID_CREDENTIALS": "メールアドレスまたはパスワードが違います",
    "RATE_LIMITED": "時間をおいて再度お試しください",
    "INTERNAL_SERVER_ERROR": "時間をおいて再度お試しください",
}


def exception_handler(exc, context):
    response = drf_exception_handler(exc, context)

    if response is None:
        if isinstance(exc, Http404):
            return _error_response(status.HTTP_404_NOT_FOUND, "NOT_FOUND")
        return None

    code = _error_code(exc, response.status_code)
    if code == "UNAUTHENTICATED":
        response.status_code = status.HTTP_401_UNAUTHORIZED

    payload = {
        "code": code,
        "message": ERROR_MESSAGES.get(code, "時間をおいて再度お試しください"),
    }

    if code == "VALIDATION_ERROR":
        payload["details"] = _normalize_details(response.data)

    return Response(payload, status=response.status_code)


def server_error_response():
    return _error_response(status.HTTP_500_INTERNAL_SERVER_ERROR, "INTERNAL_SERVER_ERROR")


def _error_response(http_status, code):
    return Response(
        {
            "code": code,
            "message": ERROR_MESSAGES[code],
        },
        status=http_status,
    )


def _error_code(exc, http_status):
    if isinstance(exc, exceptions.ValidationError):
        return "VALIDATION_ERROR"
    if isinstance(exc, exceptions.NotAuthenticated):
        return "UNAUTHENTICATED"
    if isinstance(exc, exceptions.PermissionDenied) or http_status == status.HTTP_403_FORBIDDEN:
        return "FORBIDDEN"
    if isinstance(exc, exceptions.NotFound) or http_status == status.HTTP_404_NOT_FOUND:
        return "NOT_FOUND"
    if isinstance(exc, exceptions.MethodNotAllowed) or http_status == status.HTTP_405_METHOD_NOT_ALLOWED:
        return "METHOD_NOT_ALLOWED"
    if http_status == status.HTTP_401_UNAUTHORIZED:
        return "UNAUTHENTICATED"
    return "INTERNAL_SERVER_ERROR"


def _normalize_details(data):
    if isinstance(data, Mapping):
        return {str(key): _message_list(value) for key, value in data.items()}
    return {"nonFieldErrors": _message_list(data)}


def _message_list(value):
    if isinstance(value, Mapping):
        return [str(value)]
    if isinstance(value, Sequence) and not isinstance(value, str):
        return [str(item) for item in value]
    return [str(value)]
