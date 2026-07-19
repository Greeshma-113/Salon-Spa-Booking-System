"""
Models for the Salon & Spa Booking System.
Defines all 5 database schemas as per the requirements.
"""
from django.db import models


class Customer(models.Model):
    """Module 1 – Customer Management"""
    customer_id = models.AutoField(primary_key=True)
    full_name = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15)
    gender = models.CharField(max_length=10, choices=[
        ('Male', 'Male'), ('Female', 'Female'), ('Other', 'Other')
    ])
    password = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.full_name

    class Meta:
        db_table = 'customers'


class Service(models.Model):
    """Module 2 – Service Management"""
    CATEGORY_CHOICES = [
        ('Hair Cut', 'Hair Cut'),
        ('Hair Styling', 'Hair Styling'),
        ('Hair Coloring', 'Hair Coloring'),
        ('Facial', 'Facial'),
        ('Spa', 'Spa'),
        ('Massage', 'Massage'),
        ('Manicure', 'Manicure'),
        ('Pedicure', 'Pedicure'),
    ]
    service_id = models.AutoField(primary_key=True)
    service_name = models.CharField(max_length=200)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    duration = models.IntegerField(help_text='Duration in minutes')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField()

    def __str__(self):
        return self.service_name

    class Meta:
        db_table = 'services'


class Stylist(models.Model):
    """Module 3 – Stylist Management"""
    AVAILABILITY_CHOICES = [
        ('Available', 'Available'),
        ('Busy', 'Busy'),
        ('Leave', 'Leave'),
    ]
    stylist_id = models.AutoField(primary_key=True)
    stylist_name = models.CharField(max_length=200)
    specialization = models.CharField(max_length=200)
    experience = models.IntegerField(help_text='Experience in years')
    phone = models.CharField(max_length=15)
    availability = models.CharField(
        max_length=20, choices=AVAILABILITY_CHOICES, default='Available'
    )

    def __str__(self):
        return self.stylist_name

    class Meta:
        db_table = 'stylists'


class Appointment(models.Model):
    """Module 4 – Appointment Management"""
    STATUS_CHOICES = [
        ('Booked', 'Booked'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]
    appointment_id = models.AutoField(primary_key=True)
    customer_name = models.CharField(max_length=200)
    stylist_name = models.CharField(max_length=200)
    service_name = models.CharField(max_length=200)
    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    appointment_status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default='Booked'
    )

    def __str__(self):
        return f"{self.customer_name} - {self.service_name} on {self.appointment_date}"

    class Meta:
        db_table = 'appointments'


class Payment(models.Model):
    """Module 5 – Payment Management"""
    METHOD_CHOICES = [
        ('UPI', 'UPI'),
        ('Credit Card', 'Credit Card'),
        ('Debit Card', 'Debit Card'),
        ('Cash', 'Cash'),
    ]
    STATUS_CHOICES = [
        ('Paid', 'Paid'),
        ('Pending', 'Pending'),
        ('Failed', 'Failed'),
    ]
    payment_id = models.AutoField(primary_key=True)
    customer_name = models.CharField(max_length=200)
    appointment_id = models.IntegerField()
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=20, choices=METHOD_CHOICES)
    payment_status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default='Pending'
    )
    payment_date = models.DateField()

    def __str__(self):
        return f"Payment {self.payment_id} - {self.customer_name}"

    class Meta:
        db_table = 'payments'
