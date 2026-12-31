from django.db import models


class SiteSetting(models.Model):
    site_name = models.CharField(max_length=120, default="BCS1Minutes")
    tagline = models.CharField(max_length=250, default="প্রতিদিন একটু একটু করে, বিসিএস প্রস্তুতি সম্পূর্ণ হোক।")
    adsense_enabled = models.BooleanField(default=False)
    adsense_client_id = models.CharField(max_length=120, blank=True)
    ad_sidebar_code = models.TextField(blank=True)
    ad_in_lesson_code = models.TextField(blank=True)
    ad_below_lesson_code = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.site_name
