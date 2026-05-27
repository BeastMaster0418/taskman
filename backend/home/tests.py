import datetime

from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from accounts.models import User
from tasks.models import Task


def make_user(email="test@example.com", password="password123", display_name="Test User"):
    return User.objects.create_user(email=email, password=password, display_name=display_name)


def make_task(owner, title="Task", status=Task.Status.TODO, due_date=None, deleted=False):
    t = Task.objects.create(owner_user=owner, title=title, status=status, due_date=due_date)
    if deleted:
        t.deleted_at = timezone.now()
        t.save()
    return t


class HomeSummaryViewTest(TestCase):
    URL = "/api/home/summary/"

    def setUp(self):
        self.user = make_user()
        self.other = make_user(email="other@example.com")

    def _login(self, user=None):
        u = user or self.user
        self.client.force_login(u)

    def test_unauthenticated_returns_401(self):
        res = self.client.get(self.URL)
        self.assertEqual(res.status_code, 401)
        self.assertEqual(res.json()["code"], "UNAUTHENTICATED")

    def test_empty_returns_zeros(self):
        self._login()
        res = self.client.get(self.URL)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["taskTotal"], 0)
        self.assertEqual(data["taskOpen"], 0)
        self.assertEqual(data["taskOverdue"], 0)

    def test_counts_only_own_tasks(self):
        self._login()
        make_task(self.user, "Mine")
        make_task(self.other, "Others")
        res = self.client.get(self.URL)
        self.assertEqual(res.json()["taskTotal"], 1)

    def test_task_total_counts_all_statuses(self):
        self._login()
        make_task(self.user, status=Task.Status.TODO)
        make_task(self.user, status=Task.Status.DOING)
        make_task(self.user, status=Task.Status.DONE)
        res = self.client.get(self.URL)
        self.assertEqual(res.json()["taskTotal"], 3)

    def test_task_open_excludes_done(self):
        self._login()
        make_task(self.user, status=Task.Status.TODO)
        make_task(self.user, status=Task.Status.DOING)
        make_task(self.user, status=Task.Status.DONE)
        res = self.client.get(self.URL)
        self.assertEqual(res.json()["taskOpen"], 2)

    def test_deleted_tasks_excluded(self):
        self._login()
        make_task(self.user, status=Task.Status.TODO, deleted=True)
        make_task(self.user, status=Task.Status.TODO)
        res = self.client.get(self.URL)
        data = res.json()
        self.assertEqual(data["taskTotal"], 1)
        self.assertEqual(data["taskOpen"], 1)

    def test_overdue_counts_past_due_open_tasks(self):
        self._login()
        yesterday = datetime.date.today() - datetime.timedelta(days=1)
        tomorrow = datetime.date.today() + datetime.timedelta(days=1)
        make_task(self.user, status=Task.Status.TODO, due_date=yesterday)   # overdue
        make_task(self.user, status=Task.Status.TODO, due_date=tomorrow)    # not yet
        make_task(self.user, status=Task.Status.DONE, due_date=yesterday)   # done – excluded
        make_task(self.user, status=Task.Status.TODO, due_date=None)        # no due date
        res = self.client.get(self.URL)
        self.assertEqual(res.json()["taskOverdue"], 1)

    def test_overdue_excludes_tasks_without_due_date(self):
        self._login()
        make_task(self.user, status=Task.Status.TODO, due_date=None)
        res = self.client.get(self.URL)
        self.assertEqual(res.json()["taskOverdue"], 0)

    def test_method_not_allowed(self):
        self._login()
        res = self.client.post(self.URL)
        self.assertEqual(res.status_code, 405)
