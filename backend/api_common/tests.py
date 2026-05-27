from django.conf import settings
from django.http import JsonResponse
from django.test import Client, SimpleTestCase, TestCase, override_settings
from django.urls import path
from django.views.decorators.csrf import csrf_protect
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response


class ExampleSerializer(serializers.Serializer):
    email = serializers.EmailField(error_messages={"invalid": "メールアドレスを正しく入力してください"})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def authenticated_view(request):
    return Response({"ok": True})


@api_view(["GET"])
@permission_classes([AllowAny])
def forbidden_view(request):
    raise PermissionDenied()


@api_view(["POST"])
@permission_classes([AllowAny])
def validation_view(request):
    serializer = ExampleSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(serializer.validated_data)


@api_view(["GET"])
@permission_classes([AllowAny])
def exploding_view(request):
    raise RuntimeError("database path /private/path should not leak")


@api_view(["GET"])
@permission_classes([AllowAny])
def method_view(request):
    return Response({"ok": True})


@csrf_protect
def csrf_protected_view(request):
    return JsonResponse({"ok": True})


urlpatterns = [
    path("api/test/authenticated/", authenticated_view),
    path("api/test/forbidden/", forbidden_view),
    path("api/test/validation/", validation_view),
    path("api/test/exploding/", exploding_view),
    path("api/test/method/", method_view),
    path("api/test/csrf/", csrf_protected_view),
]


@override_settings(ROOT_URLCONF=__name__)
class ApiErrorResponseTests(TestCase):
    def test_unauthenticated_response_uses_common_error_shape(self):
        response = self.client.get("/api/test/authenticated/")

        self.assertEqual(response.status_code, 401)
        self.assertEqual(
            response.json(),
            {
                "code": "UNAUTHENTICATED",
                "message": "ログインしてください",
            },
        )

    def test_forbidden_response_uses_common_error_shape(self):
        response = self.client.get("/api/test/forbidden/")

        self.assertEqual(response.status_code, 403)
        self.assertEqual(
            response.json(),
            {
                "code": "FORBIDDEN",
                "message": "権限がありません",
            },
        )

    def test_validation_error_uses_common_error_shape(self):
        response = self.client.post("/api/test/validation/", {"email": "invalid"}, content_type="application/json")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "VALIDATION_ERROR")
        self.assertEqual(response.json()["message"], "入力内容を確認してください")
        self.assertIn("email", response.json()["details"])

    def test_method_not_allowed_uses_common_error_shape(self):
        response = self.client.post("/api/test/method/", {}, content_type="application/json")

        self.assertEqual(response.status_code, 405)
        self.assertEqual(
            response.json(),
            {
                "code": "METHOD_NOT_ALLOWED",
                "message": "許可されていない操作です",
            },
        )


@override_settings(ROOT_URLCONF=__name__, DEBUG=False)
class ApiServerErrorTests(TestCase):
    def test_server_error_does_not_leak_internal_details(self):
        response = self.client.get("/api/test/exploding/")
        body = response.content.decode("utf-8")

        self.assertEqual(response.status_code, 500)
        self.assertEqual(
            response.json(),
            {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "時間をおいて再度お試しください",
            },
        )
        self.assertNotIn("RuntimeError", body)
        self.assertNotIn("/private/path", body)
        self.assertNotIn("database path", body)


class ApiSecuritySettingTests(SimpleTestCase):
    def test_cors_is_limited_to_frontend_origin(self):
        self.assertEqual(settings.CORS_ALLOWED_ORIGINS, ["http://localhost:3000"])
        self.assertTrue(settings.CORS_ALLOW_CREDENTIALS)

    def test_session_cookie_settings(self):
        self.assertTrue(settings.SESSION_COOKIE_HTTPONLY)
        self.assertEqual(settings.SESSION_COOKIE_SAMESITE, "Lax")
        self.assertEqual(settings.SESSION_COOKIE_AGE, 60 * 60 * 8)


@override_settings(ROOT_URLCONF=__name__)
class CsrfFailureTests(SimpleTestCase):
    def test_csrf_failure_response_uses_common_error_shape(self):
        client = Client(enforce_csrf_checks=True)
        response = client.post("/api/test/csrf/", {}, content_type="application/json")

        self.assertEqual(response.status_code, 403)
        self.assertEqual(
            response.json(),
            {
                "code": "CSRF_FAILED",
                "message": "再読み込みして再度お試しください",
            },
        )
