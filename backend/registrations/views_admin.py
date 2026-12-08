import csv
import math
from django.contrib.auth import authenticate, get_user_model
from django.db.models import Count, Q, QuerySet
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from .models import Service, Visitor
from .serializers import AdminVisitorSerializer

User = get_user_model()


def _filter_visitors(
    search: str = '',
    category: str = '',
    service_slug: str = '',
    sort: str = 'newest',
) -> QuerySet[Visitor]:
    order_fields = ('created_at', 'id') if sort == 'oldest' else ('-created_at', '-id')
    queryset = Visitor.objects.prefetch_related('services').order_by(*order_fields)

    if category in (Service.CATEGORY_BUILD, Service.CATEGORY_OPERATIONS):
        queryset = queryset.filter(services__category=category)

    if service_slug:
        queryset = queryset.filter(services__slug=service_slug)

    term = search.strip()
    if term:
        queryset = queryset.filter(
            Q(full_name__icontains=term)
            | Q(email__icontains=term)
            | Q(mobile_number__icontains=term)
            | Q(company__icontains=term)
            | Q(designation__icontains=term)
            | Q(custom_service__icontains=term)
            | Q(enquiry_message__icontains=term)
            | Q(services__name__icontains=term)
        )

    return queryset.distinct()


@api_view(['POST'])
@permission_classes([AllowAny])
def admin_login(request):
    identifier = (request.data.get('username') or '').strip()
    password = request.data.get('password') or ''

    if not identifier or not password:
        return Response(
            {'detail': 'Username/email and password are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    username = identifier
    if '@' in identifier:
        matched_user = User.objects.filter(email__iexact=identifier).first()
        if matched_user:
            username = matched_user.get_username()

    user = authenticate(request, username=username, password=password)
    if user is None or not user.is_active:
        return Response(
            {'detail': 'Invalid credentials.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if not user.is_staff:
        return Response(
            {'detail': 'You do not have employee admin access.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {
            'token': token.key,
            'user': {
                'username': user.get_username(),
                'email': user.email,
                'full_name': user.get_full_name() or user.get_username(),
            },
        }
    )


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_logout(request):
    if hasattr(request.user, 'auth_token'):
        request.user.auth_token.delete()
    return Response({'detail': 'Signed out.'})


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_me(request):
    user = request.user
    return Response(
        {
            'username': user.get_username(),
            'email': user.email,
            'full_name': user.get_full_name() or user.get_username(),
        }
    )


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_dashboard_summary(request):
    total_visitors = Visitor.objects.count()
    software_dev_visitors = (
        Visitor.objects.filter(services__slug='software-development')
        .distinct()
        .count()
    )
    other_services_visitors = (
        Visitor.objects.filter(services__slug='other-services')
        .distinct()
        .count()
    )
    notes_visitors = Visitor.objects.exclude(enquiry_message='').count()
    build_visitors = (
        Visitor.objects.filter(services__category=Service.CATEGORY_BUILD)
        .distinct()
        .count()
    )
    operations_visitors = (
        Visitor.objects.filter(services__category=Service.CATEGORY_OPERATIONS)
        .distinct()
        .count()
    )
    multi_service_visitors = (
        Visitor.objects.annotate(service_count=Count('services', distinct=True))
        .filter(service_count__gt=1)
        .count()
    )

    services = (
        Service.objects.filter(is_active=True)
        .annotate(visitor_count=Count('visitors', distinct=True))
        .order_by('display_order', 'id')
    )
    service_counts = [
        {
            'id': s.id,
            'slug': s.slug,
            'name': s.name,
            'description': s.description,
            'category': s.category,
            'visitor_count': s.visitor_count,
        }
        for s in services
    ]

    recent_visitors = Visitor.objects.prefetch_related('services').order_by('-created_at', '-id')[:5]

    return Response(
        {
            'total_visitors': total_visitors,
            'software_dev_visitors': software_dev_visitors,
            'other_services_visitors': other_services_visitors,
            'notes_visitors': notes_visitors,
            'build_visitors': build_visitors,
            'operations_visitors': operations_visitors,
            'multi_service_visitors': multi_service_visitors,
            'services': service_counts,
            'recent_visitors': AdminVisitorSerializer(recent_visitors, many=True).data,
        }
    )


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_visitor_list(request):
    search = request.query_params.get('search', '')
    category = request.query_params.get('category', '').strip().upper()
    service_slug = request.query_params.get('service', '').strip()
    sort = request.query_params.get('sort', 'newest').strip().lower()

    try:
        page = max(1, int(request.query_params.get('page', '1')))
    except ValueError:
        page = 1

    try:
        page_size = min(100, max(1, int(request.query_params.get('page_size', '20'))))
    except ValueError:
        page_size = 20

    total_count = Visitor.objects.count()
    queryset = _filter_visitors(
        search=search,
        category=category,
        service_slug=service_slug,
        sort=sort,
    )
    filtered_count = queryset.count()
    total_pages = max(1, math.ceil(filtered_count / page_size))
    page = min(page, total_pages)

    offset = (page - 1) * page_size
    page_items = queryset[offset : offset + page_size]
    serializer = AdminVisitorSerializer(page_items, many=True)

    return Response(
        {
            'total_count': total_count,
            'filtered_count': filtered_count,
            'page': page,
            'page_size': page_size,
            'total_pages': total_pages,
            'visitors': serializer.data,
        }
    )


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_visitor_export_csv(request):
    search = request.query_params.get('search', '')
    category = request.query_params.get('category', '').strip().upper()
    service_slug = request.query_params.get('service', '').strip()
    sort = request.query_params.get('sort', 'newest').strip().lower()

    visitors = _filter_visitors(
        search=search,
        category=category,
        service_slug=service_slug,
        sort=sort,
    )

    response = HttpResponse(content_type='text/csv; charset=utf-8')
    response['Content-Disposition'] = 'attachment; filename="aveon-psg2026-visitors.csv"'

    writer = csv.writer(response)
    writer.writerow([
        'ID',
        'Full Name',
        'Mobile Number',
        'Email',
        'Company',
        'Designation',
        'Interested Services',
        'Specified Service',
        'Additional Notes / Enquiry',
        'Consent Given',
        'Registered At (IST)',
    ])

    ist_tz = timezone.get_current_timezone()
    for visitor in visitors:
        services_list = '; '.join(s.name for s in visitor.services.all())
        local_dt = timezone.localtime(visitor.created_at, ist_tz).strftime('%Y-%m-%d %H:%M:%S')
        writer.writerow([
            visitor.id,
            visitor.full_name,
            visitor.mobile_number,
            visitor.email,
            visitor.company,
            visitor.designation,
            services_list,
            visitor.custom_service,
            visitor.enquiry_message,
            'Yes' if visitor.consent_given else 'No',
            local_dt,
        ])

    return response
