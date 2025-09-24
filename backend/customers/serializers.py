from rest_framework import serializers
from django.db import transaction
from .models import Customer, Address, Order, Payment


class AddressSerializer(serializers.ModelSerializer):
    """
    Serializer for Address model
    """
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    
    class Meta:
        model = Address
        fields = [
            'id', 'customer', 'customer_name', 'address_type', 'street_address',
            'city', 'state', 'postal_code', 'country', 'is_primary',
            'date_created', 'date_updated'
        ]
        read_only_fields = ['id', 'date_created', 'date_updated']
    
    def validate(self, data):
        # Ensure only one primary address per customer
        if data.get('is_primary', False):
            customer = data['customer']
            existing_primary = Address.objects.filter(
                customer=customer, 
                is_primary=True
            ).exclude(id=self.instance.id if self.instance else None)
            
            if existing_primary.exists():
                raise serializers.ValidationError(
                    "Customer already has a primary address. Please unset the existing primary address first."
                )
        
        return data


class CustomerSerializer(serializers.ModelSerializer):
    """
    Serializer for Customer model
    """
    addresses = AddressSerializer(many=True, read_only=True)
    address_count = serializers.IntegerField(read_only=True)
    has_multiple_addresses = serializers.BooleanField(read_only=True)
    full_name = serializers.CharField(read_only=True)
    
    class Meta:
        model = Customer
        fields = [
            'id', 'first_name', 'last_name', 'full_name', 'email', 'phone',
            'is_active', 'address_count', 'has_multiple_addresses',
            'addresses', 'date_created', 'date_updated'
        ]
        read_only_fields = ['id', 'date_created', 'date_updated']
    
    def validate_email(self, value):
        # Check for duplicate email
        if self.instance and self.instance.email == value:
            return value
        
        if Customer.objects.filter(email=value).exists():
            raise serializers.ValidationError("A customer with this email already exists.")
        
        return value
    
    def validate_phone(self, value):
        # Check for duplicate phone
        if self.instance and self.instance.phone == value:
            return value
        
        if Customer.objects.filter(phone=value).exists():
            raise serializers.ValidationError("A customer with this phone number already exists.")
        
        return value


class CustomerCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating customers with initial address
    """
    street_address = serializers.CharField(write_only=True)
    city = serializers.CharField(write_only=True)
    state = serializers.CharField(write_only=True)
    postal_code = serializers.CharField(write_only=True)
    country = serializers.CharField(write_only=True, default="United States")
    
    class Meta:
        model = Customer
        fields = [
            'first_name', 'last_name', 'email', 'phone', 'is_active',
            'street_address', 'city', 'state', 'postal_code', 'country'
        ]
    
    def validate_email(self, value):
        if Customer.objects.filter(email=value).exists():
            raise serializers.ValidationError("A customer with this email already exists.")
        return value
    
    def validate_phone(self, value):
        if Customer.objects.filter(phone=value).exists():
            raise serializers.ValidationError("A customer with this phone number already exists.")
        return value
    
    @transaction.atomic
    def create(self, validated_data):
        # Extract address data
        address_data = {
            'street_address': validated_data.pop('street_address'),
            'city': validated_data.pop('city'),
            'state': validated_data.pop('state'),
            'postal_code': validated_data.pop('postal_code'),
            'country': validated_data.pop('country', 'United States'),
        }
        
        # Create customer
        customer = Customer.objects.create(**validated_data)
        
        # Create primary address
        address_data['customer'] = customer
        address_data['is_primary'] = True
        Address.objects.create(**address_data)
        
        return customer


class OrderSerializer(serializers.ModelSerializer):
    """
    Serializer for Order model
    """
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    shipping_address_str = serializers.CharField(source='shipping_address', read_only=True)
    billing_address_str = serializers.CharField(source='billing_address', read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id', 'customer', 'customer_name', 'order_number', 'status',
            'total_amount', 'shipping_address', 'billing_address',
            'shipping_address_str', 'billing_address_str',
            'order_date', 'delivery_date', 'notes'
        ]
        read_only_fields = ['id', 'order_date']


class PaymentSerializer(serializers.ModelSerializer):
    """
    Serializer for Payment model
    """
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'id', 'customer', 'customer_name', 'order', 'order_number',
            'payment_method', 'amount', 'status', 'transaction_id',
            'payment_date', 'notes'
        ]
        read_only_fields = ['id', 'payment_date']


class CustomerDetailSerializer(CustomerSerializer):
    """
    Detailed serializer for Customer with orders and payments
    """
    orders = OrderSerializer(many=True, read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    
    class Meta(CustomerSerializer.Meta):
        fields = CustomerSerializer.Meta.fields + ['orders', 'payments']


class AddressCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating addresses
    """
    class Meta:
        model = Address
        fields = [
            'customer', 'address_type', 'street_address', 'city', 'state',
            'postal_code', 'country', 'is_primary'
        ]
    
    def validate(self, data):
        # Ensure only one primary address per customer
        if data.get('is_primary', False):
            customer = data['customer']
            existing_primary = Address.objects.filter(
                customer=customer, 
                is_primary=True
            )
            
            if existing_primary.exists():
                raise serializers.ValidationError(
                    "Customer already has a primary address. Please unset the existing primary address first."
                )
        
        return data





