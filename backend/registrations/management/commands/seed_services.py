from django.core.management.base import BaseCommand
from registrations.models import Service

AVEON_EXISTING_SERVICES = [
    {
        'slug': 'process-automation',
        'name': 'Process Automation',
        'description': 'Workflow Automation',
        'category': Service.CATEGORY_BUILD,
        'display_order': 1,
    },
    {
        'slug': 'mobile-app-development',
        'name': 'Mobile App Development',
        'description': 'iOS & Android Apps',
        'category': Service.CATEGORY_BUILD,
        'display_order': 2,
    },
    {
        'slug': 'custom-software-development',
        'name': 'Custom Software Development',
        'description': 'Bespoke Development',
        'category': Service.CATEGORY_BUILD,
        'display_order': 3,
    },
    {
        'slug': 'order-management-system',
        'name': 'Order Management System',
        'description': 'Orders & Procurement',
        'category': Service.CATEGORY_OPERATIONS,
        'display_order': 4,
    },
    {
        'slug': 'warehouse-management-system',
        'name': 'Warehouse Management System',
        'description': 'Inventory & Logistics',
        'category': Service.CATEGORY_OPERATIONS,
        'display_order': 5,
    },
    {
        'slug': 'offshore-team',
        'name': 'Offshore Team',
        'description': 'Dedicated Dev Teams',
        'category': Service.CATEGORY_OPERATIONS,
        'display_order': 6,
    },
    {
        'slug': 'software-development',
        'name': 'Software Development',
        'description': 'Software Development',
        'category': Service.CATEGORY_BUILD,
        'display_order': 7,
    },
    {
        'slug': 'other-services',
        'name': 'Other Services',
        'description': 'Custom Specified Service',
        'category': Service.CATEGORY_OPERATIONS,
        'display_order': 8,
    },
]


class Command(BaseCommand):
    help = 'Seed Aveon Infotech services.'

    def handle(self, *args, **options):
        created_count = 0
        updated_count = 0

        for item in AVEON_EXISTING_SERVICES:
            _, created = Service.objects.update_or_create(
                slug=item['slug'],
                defaults={
                    'name': item['name'],
                    'description': item['description'],
                    'category': item['category'],
                    'display_order': item['display_order'],
                    'is_active': True,
                },
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Services seeded: {created_count} created, {updated_count} updated.'
            )
        )
