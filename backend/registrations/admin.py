from django.contrib import admin
from .models import Service, Visitor, VisitorServiceInterest


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'slug', 'display_order', 'is_active')
    list_filter = ('category', 'is_active')
    search_fields = ('name', 'description', 'slug')
    ordering = ('display_order', 'id')


class VisitorServiceInterestInline(admin.TabularInline):
    model = VisitorServiceInterest
    extra = 0
    readonly_fields = ('created_at',)


@admin.register(Visitor)
class VisitorAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'mobile_number', 'email', 'company', 'consent_given', 'created_at')
    list_filter = ('consent_given', 'created_at')
    search_fields = ('full_name', 'mobile_number', 'email', 'company', 'designation')
    readonly_fields = ('created_at', 'submission_token')
    inlines = [VisitorServiceInterestInline]
