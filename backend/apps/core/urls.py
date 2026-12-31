from django.urls import path
from .views import GlobalSearchView, PublicStatsView, SiteSettingsView, VerifyActionPasswordView

urlpatterns = [
    path("stats/", PublicStatsView.as_view(), name="public-stats"),
    path("search/", GlobalSearchView.as_view(), name="global-search"),
    path("settings/", SiteSettingsView.as_view(), name="site-settings"),
    path("verify-action-password/", VerifyActionPasswordView.as_view(), name="verify-action-password"),
]
