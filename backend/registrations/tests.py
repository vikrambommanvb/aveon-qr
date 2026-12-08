import uuid
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from registrations.models import Visitor, VisitorServiceInterest

User = get_user_model()


class RegistrationApiTests(APITestCase):
    def setUp(self):
        call_command('seed_services')

    def test_service_list_returns_seeded_services(self):
        response = self.client.get(reverse('api-services'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        services = response.data['services']
        self.assertEqual(len(services), 8)
        self.assertEqual(
            [s['slug'] for s in services],
            [
                'process-automation',
                'mobile-app-development',
                'custom-software-development',
                'order-management-system',
                'warehouse-management-system',
                'offshore-team',
                'software-development',
                'other-services',
            ],
        )

    def test_other_services_requires_custom_service_and_persists_notes(self):
        missing_custom = self.client.post(
            reverse('api-register-visitor'),
            {
                'full_name': 'Divya R',
                'mobile_number': '9876543211',
                'email': 'divya@example.com',
                'consent_given': True,
                'service_slugs': ['other-services'],
            },
            format='json',
        )
        self.assertEqual(missing_custom.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('custom_service', missing_custom.data)

        valid_res = self.client.post(
            reverse('api-register-visitor'),
            {
                'full_name': 'Divya R',
                'mobile_number': '9876543211',
                'email': 'divya@example.com',
                'consent_given': True,
                'service_slugs': ['other-services'],
                'custom_service': 'Cloud migration consulting',
                'enquiry_message': 'Need timeline estimate.',
            },
            format='json',
        )
        self.assertEqual(valid_res.status_code, status.HTTP_201_CREATED)
        visitor = Visitor.objects.get(id=valid_res.data['id'])
        self.assertEqual(visitor.custom_service, 'Cloud migration consulting')
        self.assertIn('Specified Service: Cloud migration consulting', visitor.enquiry_message)
        self.assertIn('Need timeline estimate.', visitor.enquiry_message)

    def test_register_visitor_success_and_duplicate_token_protection(self):
        token = str(uuid.uuid4())
        payload = {
            'full_name': 'Arjun Kumar',
            'mobile_number': '+91 98765 43210',
            'email': 'arjun@example.com',
            'company': 'Example Industries',
            'designation': 'Operations Manager',
            'enquiry_message': 'Interested in workflow automation.',
            'consent_given': True,
            'service_slugs': ['process-automation', 'order-management-system'],
            'submission_token': token,
        }

        first_response = self.client.post(reverse('api-register-visitor'), payload, format='json')
        self.assertEqual(first_response.status_code, status.HTTP_201_CREATED)
        self.assertFalse(first_response.data['duplicate_prevented'])
        self.assertEqual(Visitor.objects.count(), 1)
        self.assertEqual(VisitorServiceInterest.objects.count(), 2)

        # Duplicate click with same submission_token should not create a second visitor
        second_response = self.client.post(reverse('api-register-visitor'), payload, format='json')
        self.assertEqual(second_response.status_code, status.HTTP_200_OK)
        self.assertTrue(second_response.data['duplicate_prevented'])
        self.assertEqual(Visitor.objects.count(), 1)
        self.assertEqual(VisitorServiceInterest.objects.count(), 2)

    def test_register_visitor_requires_consent_and_valid_services(self):
        payload = {
            'full_name': 'Priya S',
            'mobile_number': '9876543210',
            'email': 'priya@example.com',
            'consent_given': False,
            'service_slugs': ['non-existent-service'],
        }
        response = self.client.post(reverse('api-register-visitor'), payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('consent_given', response.data)
        self.assertIn('service_slugs', response.data)
        self.assertEqual(Visitor.objects.count(), 0)


class AdminApiTests(APITestCase):
    def setUp(self):
        call_command('seed_services')
        self.staff_user = User.objects.create_user(
            username='staff_emp',
            email='emp@aveoninfotech.com',
            password='StrongPassword123!',
            is_staff=True,
        )
        self.regular_user = User.objects.create_user(
            username='regular_user',
            email='user@example.com',
            password='StrongPassword123!',
            is_staff=False,
        )
        self.client.post(
            reverse('api-register-visitor'),
            {
                'full_name': 'Karthik R',
                'mobile_number': '9876543210',
                'email': 'karthik@example.com',
                'company': 'Coimbatore Precision',
                'designation': 'Director',
                'enquiry_message': 'Looking for WMS integration.',
                'consent_given': True,
                'service_slugs': ['warehouse-management-system'],
            },
            format='json',
        )

    def test_public_cannot_access_admin_endpoints(self):
        res_list = self.client.get(reverse('api-admin-visitors'))
        res_csv = self.client.get(reverse('api-admin-visitors-export'))
        self.assertEqual(res_list.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(res_csv.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_non_staff_cannot_login_to_admin(self):
        res = self.client.post(
            reverse('api-admin-login'),
            {'username': 'regular_user', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_can_login_search_and_export_csv(self):
        login_res = self.client.post(
            reverse('api-admin-login'),
            {'username': 'emp@aveoninfotech.com', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        token = login_res.data['token']

        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')

        list_res = self.client.get(reverse('api-admin-visitors'), {'search': 'WMS'})
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.data['total_count'], 1)
        self.assertEqual(list_res.data['filtered_count'], 1)

        csv_res = self.client.get(reverse('api-admin-visitors-export'))
        self.assertEqual(csv_res.status_code, status.HTTP_200_OK)
        self.assertIn('text/csv', csv_res['Content-Type'])
        body = csv_res.content.decode('utf-8')
        self.assertIn('Karthik R', body)
        self.assertIn('Warehouse Management System', body)

    def test_admin_summary_category_and_service_filtering(self):
        # Register a second visitor selecting both BUILD and OPERATIONS services
        self.client.post(
            reverse('api-register-visitor'),
            {
                'full_name': 'Meena Devi',
                'mobile_number': '9876501234',
                'email': 'meena@example.com',
                'company': 'Tex Corp',
                'designation': 'CTO',
                'consent_given': True,
                'service_slugs': ['process-automation', 'order-management-system'],
            },
            format='json',
        )

        login_res = self.client.post(
            reverse('api-admin-login'),
            {'username': 'staff_emp', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {login_res.data['token']}")

        summary = self.client.get(reverse('api-admin-summary'))
        self.assertEqual(summary.status_code, status.HTTP_200_OK)
        self.assertEqual(summary.data['total_visitors'], 2)
        self.assertEqual(summary.data['build_visitors'], 1)
        self.assertEqual(summary.data['operations_visitors'], 2)
        self.assertEqual(summary.data['multi_service_visitors'], 1)

        build_list = self.client.get(reverse('api-admin-visitors'), {'category': 'BUILD'})
        self.assertEqual(build_list.data['filtered_count'], 1)
        self.assertEqual(build_list.data['visitors'][0]['full_name'], 'Meena Devi')

        wms_list = self.client.get(
            reverse('api-admin-visitors'),
            {'service': 'warehouse-management-system'},
        )
        self.assertEqual(wms_list.data['filtered_count'], 1)
        self.assertEqual(wms_list.data['visitors'][0]['full_name'], 'Karthik R')

        oldest_list = self.client.get(reverse('api-admin-visitors'), {'sort': 'oldest'})
        self.assertEqual(oldest_list.data['visitors'][0]['full_name'], 'Karthik R')

        filtered_csv = self.client.get(
            reverse('api-admin-visitors-export'),
            {'category': 'BUILD'},
        )
        csv_body = filtered_csv.content.decode('utf-8')
        self.assertIn('Meena Devi', csv_body)
        self.assertNotIn('Karthik R', csv_body)
