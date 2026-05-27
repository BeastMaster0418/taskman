import logging
import time

from rest_framework.renderers import JSONRenderer

from .exceptions import server_error_response


access_logger = logging.getLogger("api.access")
application_logger = logging.getLogger("api.application")


class ApiAccessLogMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start = time.monotonic()
        response = self.get_response(request)

        if request.path.startswith("/api/"):
            duration_ms = int((time.monotonic() - start) * 1000)
            access_logger.info(
                "method=%s path=%s status=%s duration_ms=%s",
                request.method,
                request.path,
                response.status_code,
                duration_ms,
            )

        return response


class ApiExceptionMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_exception(self, request, exception):
        if not request.path.startswith("/api/"):
            return None

        application_logger.exception(
            "Unhandled API exception method=%s path=%s",
            request.method,
            request.path,
        )
        response = server_error_response()
        response.accepted_renderer = JSONRenderer()
        response.accepted_media_type = "application/json"
        response.renderer_context = {}
        response.render()
        return response
