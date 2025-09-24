from django.contrib import admin
from .models import Customer, Address, Order, Payment


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ['first_name', 'last_name', 'email', 'phone', 'is_active', 'date_created']
    list_filter = ['is_active', 'date_created', 'date_updated']
    search_fields = ['first_name', 'last_name', 'email', 'phone']
    readonly_fields = ['date_created', 'date_updated']
    ordering = ['-date_created']
    
    fieldsets = (
        ('Personal Information', {
            'fields': ('first_name', 'last_name', 'email', 'phone')
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Timestamps', {
            'fields': ('date_created', 'date_updated'),
            'classes': ('collapse',)
        }),
    )


class AddressInline(admin.TabularInline):
    model = Address
    extra = 0
    fields = ['address_type', 'street_address', 'city', 'state', 'postal_code', 'country', 'is_primary']


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ['customer', 'address_type', 'city', 'state', 'is_primary', 'date_created']
    list_filter = ['address_type', 'is_primary', 'city', 'state', 'country', 'date_created']
    search_fields = ['customer__first_name', 'customer__last_name', 'street_address', 'city', 'state']
    readonly_fields = ['date_created', 'date_updated']
    ordering = ['-date_created']
    
    fieldsets = (
        ('Customer', {
            'fields': ('customer',)
        }),
        ('Address Information', {
            'fields': ('address_type', 'street_address', 'city', 'state', 'postal_code', 'country')
        }),
        ('Status', {
            'fields': ('is_primary',)
        }),
        ('Timestamps', {
            'fields': ('date_created', 'date_updated'),
            'classes': ('collapse',)
        }),
    )


class OrderInline(admin.TabularInline):
    model = Order
    extra = 0
    fields = ['order_number', 'status', 'total_amount', 'order_date']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['order_number', 'customer', 'status', 'total_amount', 'order_date']
    list_filter = ['status', 'order_date', 'delivery_date']
    search_fields = ['order_number', 'customer__first_name', 'customer__last_name']
    readonly_fields = ['order_date']
    ordering = ['-order_date']
    
    fieldsets = (
        ('Order Information', {
            'fields': ('customer', 'order_number', 'status', 'total_amount')
        }),
        ('Addresses', {
            'fields': ('shipping_address', 'billing_address')
        }),
        ('Dates', {
            'fields': ('order_date', 'delivery_date')
        }),
        ('Notes', {
            'fields': ('notes',)
        }),
    )


class PaymentInline(admin.TabularInline):
    model = Payment
    extra = 0
    fields = ['payment_method', 'amount', 'status', 'transaction_id', 'payment_date']


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['transaction_id', 'customer', 'order', 'payment_method', 'amount', 'status', 'payment_date']
    list_filter = ['payment_method', 'status', 'payment_date']
    search_fields = ['transaction_id', 'customer__first_name', 'customer__last_name']
    readonly_fields = ['payment_date']
    ordering = ['-payment_date']
    
    fieldsets = (
        ('Payment Information', {
            'fields': ('customer', 'order', 'payment_method', 'amount', 'status', 'transaction_id')
        }),
        ('Date', {
            'fields': ('payment_date',)
        }),
        ('Notes', {
            'fields': ('notes',)
        }),
    )


# Update CustomerAdmin to include inlines
CustomerAdmin.inlines = [AddressInline, OrderInline, PaymentInline]





