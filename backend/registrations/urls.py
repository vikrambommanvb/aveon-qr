from django.urls import path
from . import views, views_admin

urlpatterns = [
    path('health/', views.health_check, name='api-health'),
    path('services/', views.service_list, name='api-services'),
    path('registrations/', views.register_visitor, name='api-register-visitor'),
    path('admin/login/', views_admin.admin_login, name='api-admin-login'),
    path('admin/logout/', views_admin.admin_logout, name='api-admin-logout'),
    path('admin/me/', views_admin.admin_me, name='api-admin-me'),
    path('admin/summary/', views_admin.admin_dashboard_summary, name='api-admin-summary'),
    path('admin/visitors/', views_admin.admin_visitor_list, name='api-admin-visitors'),
    path('admin/visitors/export/', views_admin.admin_visitor_export_csv, name='api-admin-visitors-export'),
]
