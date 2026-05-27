from datetime import date

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.db import connection
from django.test import TestCase

from .models import Task


class TaskModelTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            email="owner@example.com",
            password="password123",
            display_name="Owner",
        )

    def test_create_task_with_required_fields(self):
        task = Task.objects.create(
            owner_user=self.user,
            title="見積を作成する",
            description="初期リリース範囲の見積を作成する",
            status=Task.Status.TODO,
            due_date=date(2026, 5, 31),
        )

        self.assertIsInstance(task.id, str)
        self.assertTrue(task.id.startswith("tsk_"))
        self.assertEqual(task.owner_user_id, self.user.id)
        self.assertEqual(task.title, "見積を作成する")
        self.assertEqual(task.status, "todo")
        self.assertIsNotNone(task.created_at)
        self.assertIsNotNone(task.updated_at)
        self.assertIsNone(task.deleted_at)

    def test_task_validation_rules(self):
        task = Task(owner_user=self.user, title="", status="invalid")

        with self.assertRaises(ValidationError) as context:
            task.full_clean()

        self.assertIn("title", context.exception.message_dict)
        self.assertIn("status", context.exception.message_dict)

    def test_description_max_length(self):
        task = Task(
            owner_user=self.user,
            title="long description",
            description="a" * 5001,
        )

        with self.assertRaises(ValidationError) as context:
            task.full_clean()

        self.assertIn("description", context.exception.message_dict)

    def test_task_indexes_exist(self):
        with connection.cursor() as cursor:
            constraints = connection.introspection.get_constraints(cursor, Task._meta.db_table)

        self.assertIn("idx_tasks_owner_updated", constraints)
        self.assertIn("idx_tasks_owner_status", constraints)
        self.assertIn("idx_tasks_owner_due_date", constraints)
