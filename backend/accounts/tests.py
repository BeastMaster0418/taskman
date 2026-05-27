from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.conf import settings
from django.core.cache import cache
from django.middleware.csrf import _get_new_csrf_string
from django.test import Client, TestCase, override_settings
from django.urls import reverse


class UserModelTests(TestCase):
    def test_create_user_uses_string_id_and_email_login(self):
        user = get_user_model().objects.create_user(
            email="user@example.com",
            password="password123",
            display_name="山田 太郎",
        )

        self.assertIsInstance(user.id, str)
        self.assertTrue(user.id.startswith("usr_"))
        self.assertEqual(user.email, "user@example.com")
        self.assertEqual(user.display_name, "山田 太郎")
        self.assertTrue(user.check_password("password123"))

    def test_display_name_is_required(self):
        user = get_user_model()(email="user@example.com")

        with self.assertRaises(ValidationError):
            user.full_clean()

    def test_create_superuser_sets_staff_flags(self):
        user = get_user_model().objects.create_superuser(
            email="admin@example.com",
            password="password123",
            display_name="管理者",
        )

        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_superuser)


class AuthApiTests(TestCase):
    def setUp(self):
        cache.clear()
        self.user = get_user_model().objects.create_user(
            email="user@example.com",
            password="password123",
            display_name="山田 太郎",
        )
        self.client = Client(enforce_csrf_checks=True)

    def test_login_success_returns_user_and_sets_session_cookie(self):
        response = self.client.post(
            reverse("auth-login"),
            {"email": "user@example.com", "password": "password123"},
            content_type="application/json",
            **self._csrf_header(),
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "user": {
                    "id": self.user.id,
                    "email": "user@example.com",
                    "displayName": "山田 太郎",
                }
            },
        )
        self.assertIn(settings.SESSION_COOKIE_NAME, response.cookies)
        session_cookie = response.cookies[settings.SESSION_COOKIE_NAME]
        self.assertTrue(session_cookie["httponly"])
        self.assertEqual(session_cookie["samesite"], "Lax")

    def test_csrf_endpoint_sets_cookie_and_returns_token(self):
        response = self.client.get(reverse("auth-csrf"))

        self.assertEqual(response.status_code, 200)
        self.assertIn("csrfToken", response.json())
        self.assertIn(settings.CSRF_COOKIE_NAME, response.cookies)

    def test_login_validation_error(self):
        response = self.client.post(
            reverse("auth-login"),
            {"email": "not-email", "password": "short"},
            content_type="application/json",
            **self._csrf_header(),
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "VALIDATION_ERROR")
        self.assertIn("email", response.json()["details"])
        self.assertIn("password", response.json()["details"])

    def test_login_invalid_credentials_does_not_log_password(self):
        with self.assertLogs("api.application", level="WARNING") as logs:
            response = self.client.post(
                reverse("auth-login"),
                {"email": "user@example.com", "password": "wrong-password"},
                content_type="application/json",
                **self._csrf_header(),
            )

        self.assertEqual(response.status_code, 401)
        self.assertEqual(
            response.json(),
            {
                "code": "INVALID_CREDENTIALS",
                "message": "メールアドレスまたはパスワードが違います",
            },
        )
        self.assertNotIn("wrong-password", "\n".join(logs.output))

    @override_settings(LOGIN_RATE_LIMIT_ATTEMPTS=1, LOGIN_RATE_LIMIT_WINDOW_SECONDS=300)
    def test_login_rate_limit(self):
        self.client.post(
            reverse("auth-login"),
            {"email": "user@example.com", "password": "wrong-password"},
            content_type="application/json",
            **self._csrf_header(),
        )
        response = self.client.post(
            reverse("auth-login"),
            {"email": "user@example.com", "password": "wrong-password"},
            content_type="application/json",
            **self._csrf_header(),
        )

        self.assertEqual(response.status_code, 429)
        self.assertEqual(
            response.json(),
            {
                "code": "RATE_LIMITED",
                "message": "時間をおいて再度お試しください",
            },
        )

    def test_login_requires_csrf(self):
        response = self.client.post(
            reverse("auth-login"),
            {"email": "user@example.com", "password": "password123"},
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "CSRF_FAILED")

    def test_me_requires_authentication(self):
        response = self.client.get(reverse("auth-me"))

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "UNAUTHENTICATED")

    def test_me_returns_current_user(self):
        self._login()

        response = self.client.get(reverse("auth-me"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "user": {
                    "id": self.user.id,
                    "email": "user@example.com",
                    "displayName": "山田 太郎",
                }
            },
        )

    def test_logout_requires_authentication(self):
        response = self.client.post(reverse("auth-logout"), {}, content_type="application/json", **self._csrf_header())

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "UNAUTHENTICATED")

    def test_logout_requires_csrf(self):
        self._login()
        response = self.client.post(reverse("auth-logout"), {}, content_type="application/json")

        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "CSRF_FAILED")

    def test_logout_destroys_session(self):
        self._login()

        response = self.client.post(reverse("auth-logout"), {}, content_type="application/json", **self._csrf_header())

        self.assertEqual(response.status_code, 204)
        self.assertEqual(response.content, b"")
        me_response = self.client.get(reverse("auth-me"))
        self.assertEqual(me_response.status_code, 401)

    def _login(self):
        response = self.client.post(
            reverse("auth-login"),
            {"email": "user@example.com", "password": "password123"},
            content_type="application/json",
            **self._csrf_header(),
        )
        self.assertEqual(response.status_code, 200)

    def _csrf_header(self):
        token = _get_new_csrf_string()
        self.client.cookies[settings.CSRF_COOKIE_NAME] = token
        return {"HTTP_X_CSRFTOKEN": token}
