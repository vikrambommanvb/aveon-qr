import re
from django.db import transaction
from rest_framework import serializers
from .models import Service, Visitor, VisitorServiceInterest


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ['id', 'slug', 'name', 'description', 'category']


class AdminVisitorSerializer(serializers.ModelSerializer):
    services = ServiceSerializer(many=True, read_only=True)

    class Meta:
        model = Visitor
        fields = [
            'id',
            'full_name',
            'mobile_number',
            'email',
            'company',
            'designation',
            'custom_service',
            'enquiry_message',
            'consent_given',
            'created_at',
            'services',
        ]


class VisitorRegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    mobile_number = serializers.CharField(max_length=20)
    email = serializers.EmailField()
    company = serializers.CharField(max_length=150, required=False, allow_blank=True, default='')
    designation = serializers.CharField(max_length=150, required=False, allow_blank=True, default='')
    custom_service = serializers.CharField(max_length=255, required=False, allow_blank=True, default='')
    enquiry_message = serializers.CharField(required=False, allow_blank=True, default='')
    consent_given = serializers.BooleanField()
    service_slugs = serializers.ListField(
        child=serializers.SlugField(),
        allow_empty=False,
    )
    submission_token = serializers.UUIDField(required=False, allow_null=True)

    def validate_full_name(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError('Full name must be at least 2 characters.')
        return cleaned

    def validate_mobile_number(self, value: str) -> str:
        cleaned = value.strip()
        digits = re.sub(r'[\s\-()+]', '', cleaned)
        if not re.fullmatch(r'\d{10,15}', digits):
            raise serializers.ValidationError('Enter a valid mobile number (10 to 15 digits).')
        return cleaned

    def validate_email(self, value: str) -> str:
        return value.strip().lower()

    def validate_consent_given(self, value: bool) -> bool:
        if not value:
            raise serializers.ValidationError('Consent is required to submit registration.')
        return value

    def validate_service_slugs(self, value: list[str]) -> list[str]:
        unique_slugs = list(dict.fromkeys(value))
        active_services = Service.objects.filter(slug__in=unique_slugs, is_active=True)
        found_slugs = set(active_services.values_list('slug', flat=True))
        missing = [slug for slug in unique_slugs if slug not in found_slugs]
        if missing:
            raise serializers.ValidationError(
                f'Invalid or inactive service selection: {", ".join(missing)}.'
            )
        return unique_slugs

    def validate(self, attrs: dict) -> dict:
        service_slugs = attrs.get('service_slugs', [])
        custom_service = attrs.get('custom_service', '').strip()
        if 'other-services' in service_slugs and not custom_service:
            raise serializers.ValidationError({
                'custom_service': "Please specify the service you're interested in."
            })
        attrs['custom_service'] = custom_service
        return attrs

    def create(self, validated_data: dict) -> Visitor:
        submission_token = validated_data.get('submission_token')
        if submission_token:
            existing = Visitor.objects.filter(submission_token=submission_token).first()
            if existing:
                return existing

        service_slugs = validated_data.pop('service_slugs')
        services = list(Service.objects.filter(slug__in=service_slugs, is_active=True))
        custom_service = validated_data.get('custom_service', '').strip()
        notes = validated_data.get('enquiry_message', '').strip()
        if custom_service and notes:
            formatted_enquiry = f'Specified Service: {custom_service}\n\n{notes}'
        elif custom_service:
            formatted_enquiry = f'Specified Service: {custom_service}'
        else:
            formatted_enquiry = notes

        with transaction.atomic():
            visitor = Visitor.objects.create(
                full_name=validated_data['full_name'],
                mobile_number=validated_data['mobile_number'],
                email=validated_data['email'],
                company=validated_data.get('company', '').strip(),
                designation=validated_data.get('designation', '').strip(),
                custom_service=custom_service,
                enquiry_message=formatted_enquiry,
                consent_given=validated_data['consent_given'],
                submission_token=submission_token,
            )
            VisitorServiceInterest.objects.bulk_create([
                VisitorServiceInterest(visitor=visitor, service=service)
                for service in services
            ])

        return visitor
