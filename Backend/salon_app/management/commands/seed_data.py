"""
Management command to seed the database with sample data.
Run with: python manage.py seed_data
"""
from django.core.management.base import BaseCommand
from salon_app.models import Customer, Service, Stylist, Appointment, Payment


class Command(BaseCommand):
    help = 'Seeds the database with sample data from the project requirements.'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding database with sample data...')

        # ── Customers ──────────────────────────────────────
        c1, _ = Customer.objects.get_or_create(
            email='rahul@gmail.com',
            defaults={
                'full_name': 'Rahul Sharma',
                'phone': '9876543210',
                'gender': 'Male',
                'password': 'rahul123',
            }
        )
        c2, _ = Customer.objects.get_or_create(
            email='priya@gmail.com',
            defaults={
                'full_name': 'Priya Patel',
                'phone': '9765432100',
                'gender': 'Female',
                'password': 'priya123',
            }
        )
        c3, _ = Customer.objects.get_or_create(
            email='ananya@gmail.com',
            defaults={
                'full_name': 'Ananya Singh',
                'phone': '9654321009',
                'gender': 'Female',
                'password': 'ananya123',
            }
        )
        self.stdout.write(self.style.SUCCESS(f'  OK: Customers created'))

        # ── Services ───────────────────────────────────────
        services_data = [
            {
                'service_name': 'Hair Spa',
                'category': 'Spa',
                'duration': 60,
                'price': 1200,
                'description': 'Deep conditioning hair spa treatment for nourished, shiny hair.',
            },
            {
                'service_name': 'Classic Haircut',
                'category': 'Hair Cut',
                'duration': 30,
                'price': 400,
                'description': 'Precision haircut tailored to your face shape and style.',
            },
            {
                'service_name': 'Balayage Coloring',
                'category': 'Hair Coloring',
                'duration': 120,
                'price': 3500,
                'description': 'Sun-kissed balayage highlights for a natural, dimensional look.',
            },
            {
                'service_name': 'Bridal Styling',
                'category': 'Hair Styling',
                'duration': 90,
                'price': 2500,
                'description': 'Elegant bridal updo and styling for your special day.',
            },
            {
                'service_name': 'Gold Facial',
                'category': 'Facial',
                'duration': 75,
                'price': 1800,
                'description': 'Luxury 24K gold facial for radiant, youthful skin.',
            },
            {
                'service_name': 'Swedish Massage',
                'category': 'Massage',
                'duration': 60,
                'price': 2000,
                'description': 'Full-body Swedish relaxation massage to relieve tension.',
            },
            {
                'service_name': 'Gel Manicure',
                'category': 'Manicure',
                'duration': 45,
                'price': 800,
                'description': 'Long-lasting gel manicure with cuticle care and nail art.',
            },
            {
                'service_name': 'Spa Pedicure',
                'category': 'Pedicure',
                'duration': 60,
                'price': 900,
                'description': 'Luxurious spa pedicure with scrub, mask, and massage.',
            },
        ]
        for s_data in services_data:
            Service.objects.get_or_create(service_name=s_data['service_name'], defaults=s_data)
        self.stdout.write(self.style.SUCCESS(f'  OK: Services created'))

        # ── Stylists ───────────────────────────────────────
        stylists_data = [
            {
                'stylist_name': 'Priya Sharma',
                'specialization': 'Hair Styling',
                'experience': 6,
                'phone': '9988776655',
                'availability': 'Available',
            },
            {
                'stylist_name': 'Raj Kumar',
                'specialization': 'Hair Coloring',
                'experience': 8,
                'phone': '9977665544',
                'availability': 'Available',
            },
            {
                'stylist_name': 'Meera Nair',
                'specialization': 'Facial & Spa',
                'experience': 5,
                'phone': '9966554433',
                'availability': 'Busy',
            },
            {
                'stylist_name': 'Arjun Kapoor',
                'specialization': 'Massage Therapy',
                'experience': 10,
                'phone': '9955443322',
                'availability': 'Available',
            },
            {
                'stylist_name': 'Divya Menon',
                'specialization': 'Manicure & Pedicure',
                'experience': 4,
                'phone': '9944332211',
                'availability': 'Leave',
            },
        ]
        for st_data in stylists_data:
            Stylist.objects.get_or_create(stylist_name=st_data['stylist_name'], defaults=st_data)
        self.stdout.write(self.style.SUCCESS(f'  OK: Stylists created'))

        # ── Appointments ───────────────────────────────────
        if not Appointment.objects.exists():
            a1 = Appointment.objects.create(
                customer_name='Rahul Sharma',
                stylist_name='Priya Sharma',
                service_name='Hair Spa',
                appointment_date='2026-08-20',
                appointment_time='11:30',
                total_amount=1200,
                appointment_status='Booked',
            )
            Appointment.objects.create(
                customer_name='Priya Patel',
                stylist_name='Raj Kumar',
                service_name='Balayage Coloring',
                appointment_date='2026-08-22',
                appointment_time='14:00',
                total_amount=3500,
                appointment_status='Booked',
            )
            Appointment.objects.create(
                customer_name='Ananya Singh',
                stylist_name='Meera Nair',
                service_name='Gold Facial',
                appointment_date='2026-07-15',
                appointment_time='10:00',
                total_amount=1800,
                appointment_status='Completed',
            )
            self.stdout.write(self.style.SUCCESS(f'  OK: Appointments created'))

        # ── Payments ───────────────────────────────────────
        if not Payment.objects.exists():
            Payment.objects.create(
                customer_name='Rahul Sharma',
                appointment_id=1,
                amount=1200,
                payment_method='UPI',
                payment_status='Paid',
                payment_date='2026-08-20',
            )
            Payment.objects.create(
                customer_name='Ananya Singh',
                appointment_id=3,
                amount=1800,
                payment_method='Credit Card',
                payment_status='Paid',
                payment_date='2026-07-15',
            )
            Payment.objects.create(
                customer_name='Priya Patel',
                appointment_id=2,
                amount=3500,
                payment_method='Debit Card',
                payment_status='Pending',
                payment_date='2026-08-22',
            )
            self.stdout.write(self.style.SUCCESS(f'  OK: Payments created'))

        self.stdout.write(self.style.SUCCESS('\nDatabase seeded successfully!'))
