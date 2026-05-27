import logging

from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from tasks.models import Task

application_logger = logging.getLogger("api.application")


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def home_summary_view(request):
    user = request.user
    today = timezone.localdate()

    base_qs = Task.objects.filter(owner_user=user, deleted_at__isnull=True)

    task_total = base_qs.count()
    task_open = base_qs.exclude(status=Task.Status.DONE).count()
    task_overdue = (
        base_qs
        .exclude(status=Task.Status.DONE)
        .filter(due_date__isnull=False, due_date__lt=today)
        .count()
    )

    application_logger.info(
        "home_summary user_id=%s total=%d open=%d overdue=%d",
        user.id,
        task_total,
        task_open,
        task_overdue,
    )

    return Response({
        "taskTotal": task_total,
        "taskOpen": task_open,
        "taskOverdue": task_overdue,
    })
