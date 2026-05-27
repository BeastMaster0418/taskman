from django.urls import path

from .views import home_summary_view

urlpatterns = [
    path("summary/", home_summary_view, name="home-summary"),
]
