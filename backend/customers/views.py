from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count
from django.shortcuts import get_object_or_404

from .models import Customer, Address, Order, Payment
from .serializers import (
    CustomerSerializer, CustomerCreateSerializer, CustomerDetailSerializer,
    AddressSerializer, AddressCreateSerializer, OrderSerializer, PaymentSerializer
)


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class CustomerViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Customer CRUD operations
    """
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    # Only include actual Customer model fields here; address filters are handled in get_queryset
    filterset_fields = ['is_active']
    search_fields = ['first_name', 'last_name', 'email', 'phone']
    ordering_fields = ['first_name', 'last_name', 'email', 'date_created']
    ordering = ['-date_created']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CustomerCreateSerializer
        elif self.action == 'retrieve':
            return CustomerDetailSerializer
        return CustomerSerializer
    
    def get_queryset(self):
        queryset = Customer.objects.all()
        
        # Filter by city
        city = self.request.query_params.get('city', None)
        if city:
            queryset = queryset.filter(addresses__city__icontains=city).distinct()
        
        # Filter by state
        state = self.request.query_params.get('state', None)
        if state:
            queryset = queryset.filter(addresses__state__icontains=state).distinct()
        
        # Filter by postal code
        postal_code = self.request.query_params.get('postal_code', None)
        if postal_code:
            queryset = queryset.filter(addresses__postal_code__icontains=postal_code).distinct()
        
        # Filter by multiple addresses
        multiple_addresses = self.request.query_params.get('multiple_addresses', None)
        if multiple_addresses == 'true':
            # Use a non-conflicting annotation name to avoid clashing with the
            # model property `address_count` which has no setter
            queryset = queryset.annotate(
                num_addresses=Count('addresses')
            ).filter(num_addresses__gt=1)
        elif multiple_addresses == 'false':
            queryset = queryset.annotate(
                num_addresses=Count('addresses')
            ).filter(num_addresses=1)
        
        return queryset

    def destroy(self, request, *args, **kwargs):
        """
        Prevent deletion if the customer has linked orders or payments.
        Returns 400 with a descriptive message instead of deleting.
        """
        customer = self.get_object()
        has_orders = customer.orders.exists()
        has_payments = customer.payments.exists()

        if has_orders or has_payments:
            details = []
            if has_orders:
                details.append('orders')
            if has_payments:
                details.append('payments')
            return Response(
                {
                    'detail': (
                        'Cannot delete customer with linked ' + ' and '.join(details) +
                        '. Remove related records first.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return super().destroy(request, *args, **kwargs)
    
    @action(detail=True, methods=['get'])
    def addresses(self, request, pk=None):
        """
        Get all addresses for a specific customer
        """
        customer = self.get_object()
        addresses = customer.addresses.all()
        serializer = AddressSerializer(addresses, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def add_address(self, request, pk=None):
        """
        Add a new address for a customer
        """
        customer = self.get_object()
        serializer = AddressCreateSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(customer=customer)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def orders(self, request, pk=None):
        """
        Get all orders for a specific customer
        """
        customer = self.get_object()
        orders = customer.orders.all()
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def payments(self, request, pk=None):
        """
        Get all payments for a specific customer
        """
        customer = self.get_object()
        payments = customer.payments.all()
        serializer = PaymentSerializer(payments, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        """
        Advanced search for customers
        """
        query = request.query_params.get('q', '')
        if not query:
            return Response({'error': 'Query parameter "q" is required'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        # Search across multiple fields
        customers = Customer.objects.filter(
            Q(first_name__icontains=query) |
            Q(last_name__icontains=query) |
            Q(email__icontains=query) |
            Q(phone__icontains=query) |
            Q(addresses__street_address__icontains=query) |
            Q(addresses__city__icontains=query) |
            Q(addresses__state__icontains=query) |
            Q(addresses__postal_code__icontains=query)
        ).distinct()
        
        page = self.paginate_queryset(customers)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(customers, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def multiple_addresses(self, request):
        """
        Get customers with multiple addresses
        """
        customers = Customer.objects.annotate(
            address_count=Count('addresses')
        ).filter(address_count__gt=1)
        
        page = self.paginate_queryset(customers)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(customers, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def single_address(self, request):
        """
        Get customers with only one address
        """
        customers = Customer.objects.annotate(
            address_count=Count('addresses')
        ).filter(address_count=1)
        
        page = self.paginate_queryset(customers)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(customers, many=True)
        return Response(serializer.data)


class AddressViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Address CRUD operations
    """
    queryset = Address.objects.all()
    serializer_class = AddressSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['customer', 'address_type', 'city', 'state', 'postal_code', 'country', 'is_primary']
    search_fields = ['street_address', 'city', 'state', 'postal_code']
    ordering_fields = ['city', 'state', 'postal_code', 'date_created']
    ordering = ['-date_created']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return AddressCreateSerializer
        return AddressSerializer
    
    @action(detail=True, methods=['post'])
    def set_primary(self, request, pk=None):
        """
        Set an address as primary for its customer
        """
        address = self.get_object()
        
        # Unset all other primary addresses for this customer
        Address.objects.filter(
            customer=address.customer, 
            is_primary=True
        ).update(is_primary=False)
        
        # Set this address as primary
        address.is_primary = True
        address.save()
        
        serializer = self.get_serializer(address)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_customer(self, request):
        """
        Get addresses filtered by customer ID
        """
        customer_id = request.query_params.get('customer_id')
        if not customer_id:
            return Response({'error': 'customer_id parameter is required'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        addresses = self.get_queryset().filter(customer_id=customer_id)
        page = self.paginate_queryset(addresses)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(addresses, many=True)
        return Response(serializer.data)


class OrderViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Order CRUD operations
    """
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['customer', 'status', 'order_date']
    search_fields = ['order_number', 'customer__first_name', 'customer__last_name']
    ordering_fields = ['order_date', 'total_amount', 'status']
    ordering = ['-order_date']


class PaymentViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Payment CRUD operations
    """
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['customer', 'order', 'payment_method', 'status', 'payment_date']
    search_fields = ['transaction_id', 'customer__first_name', 'customer__last_name']
    ordering_fields = ['payment_date', 'amount', 'status']
    ordering = ['-payment_date']

