# Generated manually for the initial MVP schema.

from django.conf import settings
import django.core.validators
from django.db import migrations, models
import django.db.models.deletion
import tasks.models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Task",
            fields=[
                ("id", models.CharField(default=tasks.models.generate_task_id, editable=False, max_length=40, primary_key=True, serialize=False)),
                ("title", models.CharField(max_length=100)),
                ("description", models.TextField(blank=True, validators=[django.core.validators.MaxLengthValidator(5000)])),
                ("status", models.CharField(choices=[("todo", "todo"), ("doing", "doing"), ("done", "done")], default="todo", max_length=10)),
                ("due_date", models.DateField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("deleted_at", models.DateTimeField(blank=True, null=True)),
                (
                    "owner_user",
                    models.ForeignKey(
                        db_column="owner_user_id",
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="tasks",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "db_table": "tasks",
                "ordering": ["-updated_at"],
            },
        ),
        migrations.AddIndex(
            model_name="task",
            index=models.Index(fields=["owner_user", "-updated_at"], name="idx_tasks_owner_updated"),
        ),
        migrations.AddIndex(
            model_name="task",
            index=models.Index(fields=["owner_user", "status"], name="idx_tasks_owner_status"),
        ),
        migrations.AddIndex(
            model_name="task",
            index=models.Index(fields=["owner_user", "due_date"], name="idx_tasks_owner_due_date"),
        ),
    ]
