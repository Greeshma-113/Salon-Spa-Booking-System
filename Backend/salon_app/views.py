"""
Function-Based Views for the Salon & Spa Booking System.
Implements all 20 CRUD API endpoints across 5 modules.
"""
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from .models import Customer, Service, Stylist, Appointment, Payment


# ─────────────────────────────────────────────
# Helper Utilities
# ─────────────────────────────────────────────

def success_response(data, status=200):
    return JsonResponse({'status': 'success', 'data': data}, status=status, safe=False)


def error_response(message, status=400):
    return JsonResponse({'status': 'error', 'message': message}, status=status)


def parse_body(request):
    try:
        return json.loads(request.body)
    except json.JSONDecodeError:
        return {}


# ─────────────────────────────────────────────
# Module 1 – Customer Management
# ─────────────────────────────────────────────

@csrf_exempt
@require_http_methods(["POST"])
def add_customer(request):
    """POST /customers/add/ — Register a new customer."""
    data = parse_body(request)
    required = ['full_name', 'email', 'phone', 'gender', 'password']
    for field in required:
        if not data.get(field):
            return error_response(f"'{field}' is required.")
    if Customer.objects.filter(email=data['email']).exists():
        return error_response("A customer with this email already exists.")
    customer = Customer.objects.create(
        full_name=data['full_name'],
        email=data['email'],
        phone=data['phone'],
        gender=data['gender'],
        password=data['password'],
    )
    return success_response({
        'customer_id': customer.customer_id,
        'full_name': customer.full_name,
        'email': customer.email,
        'phone': customer.phone,
        'gender': customer.gender,
        'message': 'Customer registered successfully.'
    }, status=201)


@csrf_exempt
@require_http_methods(["GET"])
def get_customers(request):
    """GET /customers/ — Retrieve all customers."""
    customers = list(Customer.objects.values(
        'customer_id', 'full_name', 'email', 'phone', 'gender', 'created_at'
    ))
    return success_response(customers)


@csrf_exempt
@require_http_methods(["PUT"])
def update_customer(request, id):
    """PUT /customers/update/<id>/ — Update a customer's details."""
    try:
        customer = Customer.objects.get(customer_id=id)
    except Customer.DoesNotExist:
        return error_response("Customer not found.", status=404)
    data = parse_body(request)
    customer.full_name = data.get('full_name', customer.full_name)
    customer.email = data.get('email', customer.email)
    customer.phone = data.get('phone', customer.phone)
    customer.gender = data.get('gender', customer.gender)
    if data.get('password'):
        customer.password = data['password']
    customer.save()
    return success_response({
        'customer_id': customer.customer_id,
        'full_name': customer.full_name,
        'email': customer.email,
        'phone': customer.phone,
        'gender': customer.gender,
        'message': 'Customer updated successfully.'
    })


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_customer(request, id):
    """DELETE /customers/delete/<id>/ — Delete a customer."""
    try:
        customer = Customer.objects.get(customer_id=id)
        customer.delete()
        return success_response({'message': f'Customer {id} deleted successfully.'})
    except Customer.DoesNotExist:
        return error_response("Customer not found.", status=404)


@csrf_exempt
@require_http_methods(["POST"])
def login_customer(request):
    """POST /customers/login/ — Authenticate a customer."""
    data = parse_body(request)
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return error_response("Email and password are required.")
    try:
        customer = Customer.objects.get(email=email, password=password)
        return success_response({
            'customer_id': customer.customer_id,
            'full_name': customer.full_name,
            'email': customer.email,
            'phone': customer.phone,
            'gender': customer.gender,
            'message': 'Login successful.'
        })
    except Customer.DoesNotExist:
        return error_response("Invalid email or password.", status=401)


# ─────────────────────────────────────────────
# Module 2 – Service Management
# ─────────────────────────────────────────────

@csrf_exempt
@require_http_methods(["POST"])
def add_service(request):
    """POST /services/add/ — Add a new service."""
    data = parse_body(request)
    required = ['service_name', 'category', 'duration', 'price', 'description']
    for field in required:
        if not data.get(field):
            return error_response(f"'{field}' is required.")
    service = Service.objects.create(
        service_name=data['service_name'],
        category=data['category'],
        duration=int(data['duration']),
        price=float(data['price']),
        description=data['description'],
    )
    return success_response({
        'service_id': service.service_id,
        'service_name': service.service_name,
        'category': service.category,
        'duration': service.duration,
        'price': str(service.price),
        'description': service.description,
        'message': 'Service added successfully.'
    }, status=201)


@csrf_exempt
@require_http_methods(["GET"])
def get_services(request):
    """GET /services/ — Retrieve all services."""
    services = list(Service.objects.values(
        'service_id', 'service_name', 'category', 'duration', 'price', 'description'
    ))
    for s in services:
        s['price'] = str(s['price'])
    return success_response(services)


@csrf_exempt
@require_http_methods(["PUT"])
def update_service(request, id):
    """PUT /services/update/<id>/ — Update a service."""
    try:
        service = Service.objects.get(service_id=id)
    except Service.DoesNotExist:
        return error_response("Service not found.", status=404)
    data = parse_body(request)
    service.service_name = data.get('service_name', service.service_name)
    service.category = data.get('category', service.category)
    service.duration = int(data.get('duration', service.duration))
    service.price = float(data.get('price', service.price))
    service.description = data.get('description', service.description)
    service.save()
    return success_response({
        'service_id': service.service_id,
        'service_name': service.service_name,
        'category': service.category,
        'duration': service.duration,
        'price': str(service.price),
        'description': service.description,
        'message': 'Service updated successfully.'
    })


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_service(request, id):
    """DELETE /services/delete/<id>/ — Delete a service."""
    try:
        service = Service.objects.get(service_id=id)
        service.delete()
        return success_response({'message': f'Service {id} deleted successfully.'})
    except Service.DoesNotExist:
        return error_response("Service not found.", status=404)


# ─────────────────────────────────────────────
# Module 3 – Stylist Management
# ─────────────────────────────────────────────

@csrf_exempt
@require_http_methods(["POST"])
def add_stylist(request):
    """POST /stylists/add/ — Add a new stylist."""
    data = parse_body(request)
    required = ['stylist_name', 'specialization', 'experience', 'phone', 'availability']
    for field in required:
        if data.get(field) is None:
            return error_response(f"'{field}' is required.")
    stylist = Stylist.objects.create(
        stylist_name=data['stylist_name'],
        specialization=data['specialization'],
        experience=int(data['experience']),
        phone=data['phone'],
        availability=data['availability'],
    )
    return success_response({
        'stylist_id': stylist.stylist_id,
        'stylist_name': stylist.stylist_name,
        'specialization': stylist.specialization,
        'experience': stylist.experience,
        'phone': stylist.phone,
        'availability': stylist.availability,
        'message': 'Stylist added successfully.'
    }, status=201)


@csrf_exempt
@require_http_methods(["GET"])
def get_stylists(request):
    """GET /stylists/ — Retrieve all stylists."""
    stylists = list(Stylist.objects.values(
        'stylist_id', 'stylist_name', 'specialization', 'experience', 'phone', 'availability'
    ))
    return success_response(stylists)


@csrf_exempt
@require_http_methods(["PUT"])
def update_stylist(request, id):
    """PUT /stylists/update/<id>/ — Update a stylist."""
    try:
        stylist = Stylist.objects.get(stylist_id=id)
    except Stylist.DoesNotExist:
        return error_response("Stylist not found.", status=404)
    data = parse_body(request)
    stylist.stylist_name = data.get('stylist_name', stylist.stylist_name)
    stylist.specialization = data.get('specialization', stylist.specialization)
    stylist.experience = int(data.get('experience', stylist.experience))
    stylist.phone = data.get('phone', stylist.phone)
    stylist.availability = data.get('availability', stylist.availability)
    stylist.save()
    return success_response({
        'stylist_id': stylist.stylist_id,
        'stylist_name': stylist.stylist_name,
        'specialization': stylist.specialization,
        'experience': stylist.experience,
        'phone': stylist.phone,
        'availability': stylist.availability,
        'message': 'Stylist updated successfully.'
    })


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_stylist(request, id):
    """DELETE /stylists/delete/<id>/ — Delete a stylist."""
    try:
        stylist = Stylist.objects.get(stylist_id=id)
        stylist.delete()
        return success_response({'message': f'Stylist {id} deleted successfully.'})
    except Stylist.DoesNotExist:
        return error_response("Stylist not found.", status=404)


# ─────────────────────────────────────────────
# Module 4 – Appointment Management
# ─────────────────────────────────────────────

@csrf_exempt
@require_http_methods(["POST"])
def add_appointment(request):
    """POST /appointments/add/ — Book a new appointment."""
    data = parse_body(request)
    required = ['customer_name', 'stylist_name', 'service_name',
                 'appointment_date', 'appointment_time', 'total_amount']
    for field in required:
        if not data.get(field):
            return error_response(f"'{field}' is required.")
    appointment = Appointment.objects.create(
        customer_name=data['customer_name'],
        stylist_name=data['stylist_name'],
        service_name=data['service_name'],
        appointment_date=data['appointment_date'],
        appointment_time=data['appointment_time'],
        total_amount=float(data['total_amount']),
        appointment_status=data.get('appointment_status', 'Booked'),
    )
    return success_response({
        'appointment_id': appointment.appointment_id,
        'customer_name': appointment.customer_name,
        'stylist_name': appointment.stylist_name,
        'service_name': appointment.service_name,
        'appointment_date': str(appointment.appointment_date),
        'appointment_time': str(appointment.appointment_time),
        'total_amount': str(appointment.total_amount),
        'appointment_status': appointment.appointment_status,
        'message': 'Appointment booked successfully.'
    }, status=201)


@csrf_exempt
@require_http_methods(["GET"])
def get_appointments(request):
    """GET /appointments/ — Retrieve all appointments."""
    appointments = list(Appointment.objects.values(
        'appointment_id', 'customer_name', 'stylist_name', 'service_name',
        'appointment_date', 'appointment_time', 'total_amount', 'appointment_status'
    ))
    for a in appointments:
        a['appointment_date'] = str(a['appointment_date'])
        a['appointment_time'] = str(a['appointment_time'])
        a['total_amount'] = str(a['total_amount'])
    return success_response(appointments)


@csrf_exempt
@require_http_methods(["PUT"])
def update_appointment(request, id):
    """PUT /appointments/update/<id>/ — Update an appointment."""
    try:
        appointment = Appointment.objects.get(appointment_id=id)
    except Appointment.DoesNotExist:
        return error_response("Appointment not found.", status=404)
    data = parse_body(request)
    appointment.customer_name = data.get('customer_name', appointment.customer_name)
    appointment.stylist_name = data.get('stylist_name', appointment.stylist_name)
    appointment.service_name = data.get('service_name', appointment.service_name)
    appointment.appointment_date = data.get('appointment_date', appointment.appointment_date)
    appointment.appointment_time = data.get('appointment_time', appointment.appointment_time)
    appointment.total_amount = float(data.get('total_amount', appointment.total_amount))
    appointment.appointment_status = data.get('appointment_status', appointment.appointment_status)
    appointment.save()
    return success_response({
        'appointment_id': appointment.appointment_id,
        'customer_name': appointment.customer_name,
        'stylist_name': appointment.stylist_name,
        'service_name': appointment.service_name,
        'appointment_date': str(appointment.appointment_date),
        'appointment_time': str(appointment.appointment_time),
        'total_amount': str(appointment.total_amount),
        'appointment_status': appointment.appointment_status,
        'message': 'Appointment updated successfully.'
    })


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_appointment(request, id):
    """DELETE /appointments/delete/<id>/ — Delete an appointment."""
    try:
        appointment = Appointment.objects.get(appointment_id=id)
        appointment.delete()
        return success_response({'message': f'Appointment {id} deleted successfully.'})
    except Appointment.DoesNotExist:
        return error_response("Appointment not found.", status=404)


# ─────────────────────────────────────────────
# Module 5 – Payment Management
# ─────────────────────────────────────────────

@csrf_exempt
@require_http_methods(["POST"])
def add_payment(request):
    """POST /payments/add/ — Add a payment record."""
    data = parse_body(request)
    required = ['customer_name', 'appointment_id', 'amount', 'payment_method', 'payment_date']
    for field in required:
        if not data.get(field):
            return error_response(f"'{field}' is required.")
    payment = Payment.objects.create(
        customer_name=data['customer_name'],
        appointment_id=int(data['appointment_id']),
        amount=float(data['amount']),
        payment_method=data['payment_method'],
        payment_status=data.get('payment_status', 'Pending'),
        payment_date=data['payment_date'],
    )
    return success_response({
        'payment_id': payment.payment_id,
        'customer_name': payment.customer_name,
        'appointment_id': payment.appointment_id,
        'amount': str(payment.amount),
        'payment_method': payment.payment_method,
        'payment_status': payment.payment_status,
        'payment_date': str(payment.payment_date),
        'message': 'Payment recorded successfully.'
    }, status=201)


@csrf_exempt
@require_http_methods(["GET"])
def get_payments(request):
    """GET /payments/ — Retrieve all payments."""
    payments = list(Payment.objects.values(
        'payment_id', 'customer_name', 'appointment_id',
        'amount', 'payment_method', 'payment_status', 'payment_date'
    ))
    for p in payments:
        p['amount'] = str(p['amount'])
        p['payment_date'] = str(p['payment_date'])
    return success_response(payments)


@csrf_exempt
@require_http_methods(["PUT"])
def update_payment(request, id):
    """PUT /payments/update/<id>/ — Update a payment."""
    try:
        payment = Payment.objects.get(payment_id=id)
    except Payment.DoesNotExist:
        return error_response("Payment not found.", status=404)
    data = parse_body(request)
    payment.customer_name = data.get('customer_name', payment.customer_name)
    payment.appointment_id = int(data.get('appointment_id', payment.appointment_id))
    payment.amount = float(data.get('amount', payment.amount))
    payment.payment_method = data.get('payment_method', payment.payment_method)
    payment.payment_status = data.get('payment_status', payment.payment_status)
    payment.payment_date = data.get('payment_date', payment.payment_date)
    payment.save()
    return success_response({
        'payment_id': payment.payment_id,
        'customer_name': payment.customer_name,
        'appointment_id': payment.appointment_id,
        'amount': str(payment.amount),
        'payment_method': payment.payment_method,
        'payment_status': payment.payment_status,
        'payment_date': str(payment.payment_date),
        'message': 'Payment updated successfully.'
    })


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_payment(request, id):
    """DELETE /payments/delete/<id>/ — Delete a payment."""
    try:
        payment = Payment.objects.get(payment_id=id)
        payment.delete()
        return success_response({'message': f'Payment {id} deleted successfully.'})
    except Payment.DoesNotExist:
        return error_response("Payment not found.", status=404)
