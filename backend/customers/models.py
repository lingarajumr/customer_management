from django.db import models
from django.core.validators import RegexValidator
from django.utils import timezone


class Customer(models.Model):
    """
    Customer model to store customer information
    """
    first_name = models.CharField(max_length=100, verbose_name="First Name")
    last_name = models.CharField(max_length=100, verbose_name="Last Name")
    email = models.EmailField(unique=True, verbose_name="Email")
    phone = models.CharField(
        max_length=15,
        validators=[RegexValidator(
            regex=r'^\+?1?\d{9,15}$',
            message="Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed."
        )],
        verbose_name="Phone Number"
    )
    date_created = models.DateTimeField(default=timezone.now, verbose_name="Date Created")
    date_updated = models.DateTimeField(auto_now=True, verbose_name="Date Updated")
    is_active = models.BooleanField(default=True, verbose_name="Is Active")
    
    class Meta:
        ordering = ['-date_created']
        verbose_name = "Customer"
        verbose_name_plural = "Customers"
    
    def __str__(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
    
    @property
    def address_count(self):
        return self.addresses.count()
    
    @property
    def has_multiple_addresses(self):
        return self.address_count > 1


class Address(models.Model):
    """
    Address model to store customer addresses
    """
    ADDRESS_TYPES = [
        ('home', 'Home'),
        ('work', 'Work'),
        ('billing', 'Billing'),
        ('shipping', 'Shipping'),
        ('other', 'Other'),
    ]
    
    customer = models.ForeignKey(
        Customer, 
        on_delete=models.CASCADE, 
        related_name='addresses',
        verbose_name="Customer"
    )
    address_type = models.CharField(
        max_length=20, 
        choices=ADDRESS_TYPES, 
        default='home',
        verbose_name="Address Type"
    )
    street_address = models.CharField(max_length=255, verbose_name="Street Address")
    city = models.CharField(max_length=100, verbose_name="City")
    state = models.CharField(max_length=100, verbose_name="State")
    postal_code = models.CharField(max_length=20, verbose_name="Postal Code")
    country = models.CharField(max_length=100, default="United States", verbose_name="Country")
    is_primary = models.BooleanField(default=False, verbose_name="Is Primary Address")
    date_created = models.DateTimeField(default=timezone.now, verbose_name="Date Created")
    date_updated = models.DateTimeField(auto_now=True, verbose_name="Date Updated")
    
    class Meta:
        ordering = ['-is_primary', '-date_created']
        verbose_name = "Address"
        verbose_name_plural = "Addresses"
        # Allow multiple addresses of the same type for a customer.
    
    def __str__(self):
        return f"{self.customer.full_name} - {self.get_address_type_display()}"
    
    def save(self, *args, **kwargs):
        # Ensure only one primary address per customer
        if self.is_primary:
            Address.objects.filter(customer=self.customer, is_primary=True).update(is_primary=False)
        super().save(*args, **kwargs)


class Order(models.Model):
    """
    Order model to store customer orders
    """
    ORDER_STATUS = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
        ('returned', 'Returned'),
    ]
    
    customer = models.ForeignKey(
        Customer, 
        on_delete=models.CASCADE, 
        related_name='orders',
        verbose_name="Customer"
    )
    order_number = models.CharField(max_length=50, unique=True, verbose_name="Order Number")
    status = models.CharField(
        max_length=20, 
        choices=ORDER_STATUS, 
        default='pending',
        verbose_name="Order Status"
    )
    total_amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        verbose_name="Total Amount"
    )
    shipping_address = models.ForeignKey(
        Address,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='shipping_orders',
        verbose_name="Shipping Address"
    )
    billing_address = models.ForeignKey(
        Address,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='billing_orders',
        verbose_name="Billing Address"
    )
    order_date = models.DateTimeField(default=timezone.now, verbose_name="Order Date")
    delivery_date = models.DateTimeField(null=True, blank=True, verbose_name="Delivery Date")
    notes = models.TextField(blank=True, verbose_name="Order Notes")
    
    class Meta:
        ordering = ['-order_date']
        verbose_name = "Order"
        verbose_name_plural = "Orders"
    
    def __str__(self):
        return f"Order {self.order_number} - {self.customer.full_name}"


class Payment(models.Model):
    """
    Payment model to store payment information
    """
    PAYMENT_METHODS = [
        ('credit_card', 'Credit Card'),
        ('debit_card', 'Debit Card'),
        ('paypal', 'PayPal'),
        ('bank_transfer', 'Bank Transfer'),
        ('cash', 'Cash'),
        ('check', 'Check'),
        ('other', 'Other'),
    ]
    
    PAYMENT_STATUS = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
        ('cancelled', 'Cancelled'),
    ]
    
    customer = models.ForeignKey(
        Customer, 
        on_delete=models.CASCADE, 
        related_name='payments',
        verbose_name="Customer"
    )
    order = models.ForeignKey(
        Order, 
        on_delete=models.CASCADE, 
        related_name='payments',
        null=True,
        blank=True,
        verbose_name="Order"
    )
    payment_method = models.CharField(
        max_length=20, 
        choices=PAYMENT_METHODS, 
        verbose_name="Payment Method"
    )
    amount = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        verbose_name="Amount"
    )
    status = models.CharField(
        max_length=20, 
        choices=PAYMENT_STATUS, 
        default='pending',
        verbose_name="Payment Status"
    )
    transaction_id = models.CharField(
        max_length=100, 
        unique=True, 
        verbose_name="Transaction ID"
    )
    payment_date = models.DateTimeField(default=timezone.now, verbose_name="Payment Date")
    notes = models.TextField(blank=True, verbose_name="Payment Notes")
    
    class Meta:
        ordering = ['-payment_date']
        verbose_name = "Payment"
        verbose_name_plural = "Payments"
    
    def __str__(self):
        return f"Payment {self.transaction_id} - {self.customer.full_name}"





