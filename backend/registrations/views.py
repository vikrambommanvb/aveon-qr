from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import Service, Visitor
from .serializers import ServiceSerializer, VisitorRegistrationSerializer


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({'status': 'ok'})


@api_view(['GET'])
@permission_classes([AllowAny])
def service_list(request):
    services = Service.objects.filter(is_active=True).order_by('display_order', 'id')
    serializer = ServiceSerializer(services, many=True)
    return Response({'services': serializer.data})


@api_view(['POST'])
@permission_classes([AllowAny])
def register_visitor(request):
    submission_token = request.data.get('submission_token')
    if submission_token:
        existing = Visitor.objects.filter(submission_token=submission_token).first()
        if existing:
            return Response(
                {
                    'id': existing.id,
                    'full_name': existing.full_name,
                    'created_at': existing.created_at,
                    'duplicate_prevented': True,
                },
                status=status.HTTP_200_OK,
            )

    serializer = VisitorRegistrationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    visitor = serializer.save()

    return Response(
        {
            'id': visitor.id,
            'full_name': visitor.full_name,
            'created_at': visitor.created_at,
            'duplicate_prevented': False,
        },
        status=status.HTTP_201_CREATED,
    )
