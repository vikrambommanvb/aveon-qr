from django.db import models


class Service(models.Model):
    CATEGORY_BUILD = 'BUILD'
    CATEGORY_OPERATIONS = 'OPERATIONS'
    CATEGORY_CHOICES = [
        (CATEGORY_BUILD, 'BUILD'),
        (CATEGORY_OPERATIONS, 'OPERATIONS'),
    ]

    slug = models.SlugField(max_length=100, unique=True)
    name = models.CharField(max_length=150)
    description = models.CharField(max_length=255)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['display_order', 'id']
        verbose_name = 'Service'
        verbose_name_plural = 'Services'

    def __str__(self) -> str:
        return f'{self.name} ({self.category})'


class Visitor(models.Model):
    full_name = models.CharField(max_length=150)
    mobile_number = models.CharField(max_length=20)
    email = models.EmailField()
    company = models.CharField(max_length=150, blank=True, default='')
    designation = models.CharField(max_length=150, blank=True, default='')
    custom_service = models.CharField(max_length=255, blank=True, default='')
    enquiry_message = models.TextField(blank=True, default='')
    consent_given = models.BooleanField(default=False)
    submission_token = models.UUIDField(null=True, blank=True, unique=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    services = models.ManyToManyField(
        Service,
        through='VisitorServiceInterest',
        related_name='visitors',
    )

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Visitor'
        verbose_name_plural = 'Visitors'

    def __str__(self) -> str:
        return f'{self.full_name} ({self.email})'


class VisitorServiceInterest(models.Model):
    visitor = models.ForeignKey(
        Visitor,
        on_delete=models.CASCADE,
        related_name='service_interests',
    )
    service = models.ForeignKey(
        Service,
        on_delete=models.PROTECT,
        related_name='visitor_interests',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Visitor Service Interest'
        verbose_name_plural = 'Visitor Service Interests'
        constraints = [
            models.UniqueConstraint(
                fields=['visitor', 'service'],
                name='unique_visitor_service_interest',
            )
        ]

    def __str__(self) -> str:
        return f'{self.visitor.full_name} -> {self.service.name}'
