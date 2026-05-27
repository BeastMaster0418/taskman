from django.http import JsonResponse


def csrf_failure(request, reason=""):
    return JsonResponse(
        {
            "code": "CSRF_FAILED",
            "message": "再読み込みして再度お試しください",
        },
        status=403,
    )
