import uuid

from django.conf import settings
from django.core.validators import MaxLengthValidator
from django.db import models


def generate_task_id():
    return f"tsk_{uuid.uuid4().hex}"


class Task(models.Model):
    class Status(models.TextChoices):
        TODO = "todo", "todo"
        DOING = "doing", "doing"
        DONE = "done", "done"

    id = models.CharField(primary_key=True, max_length=40, default=generate_task_id, editable=False)
    owner_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        db_column="owner_user_id",
        related_name="tasks",
    )
    title = models.CharField(max_length=100)
    description = models.TextField(blank=True, validators=[MaxLengthValidator(5000)])
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.TODO)
    due_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        db_table = "tasks"
        indexes = [
            models.Index(fields=["owner_user", "-updated_at"], name="idx_tasks_owner_updated"),
            models.Index(fields=["owner_user", "status"], name="idx_tasks_owner_status"),
            models.Index(fields=["owner_user", "due_date"], name="idx_tasks_owner_due_date"),
        ]
        ordering = ["-updated_at"]

    def __str__(self):
        return self.title
