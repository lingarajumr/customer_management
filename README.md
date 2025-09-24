# Customer Management System

A comprehensive full-stack application for managing customers, addresses, orders, and payments built with React, Django REST Framework, and MySQL.

## Features

### Backend (Django + DRF)
- **Customer Management**: Full CRUD operations for customer records
- **Address Management**: Support for multiple addresses per customer
- **Order Management**: Track customer orders and status
- **Payment Management**: Handle payment records and transactions
- **Advanced Filtering**: Search and filter by various criteria
- **Pagination**: Efficient data loading with pagination
- **API Documentation**: RESTful API with comprehensive endpoints

### Frontend (React + Vite)
- **Responsive Design**: Mobile-first design that works on all devices
- **Modern UI**: Clean, intuitive interface with Tailwind CSS
- **Real-time Updates**: Live data updates with React Query
- **Advanced Search**: Powerful search and filtering capabilities
- **Form Validation**: Client-side and server-side validation
- **Error Handling**: Comprehensive error handling and user feedback

## Tech Stack

### Backend
- **Django 4.2.7**: Web framework
- **Django REST Framework 3.14.0**: API framework
- **MySQL**: Database
- **django-cors-headers**: CORS handling
- **django-filter**: Advanced filtering
- **python-decouple**: Environment configuration

### Frontend
- **React 18**: UI library
- **Vite**: Build tool and dev server
- **React Router**: Client-side routing
- **React Query**: Data fetching and caching
- **React Hook Form**: Form handling
- **Lucide React**: Icons
- **Axios**: HTTP client

## Prerequisites

- Python 3.8+
- Node.js 16+
- MySQL 8.0+
- Git

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd customer-management
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp env.example .env

# Edit .env file with your database credentials
# DB_NAME=customer_management
# DB_USER=your_mysql_username
# DB_PASSWORD=your_mysql_password
# DB_HOST=localhost
# DB_PORT=3306
# SECRET_KEY=your-secret-key-here

# Create MySQL database
mysql -u root -p
CREATE DATABASE customer_management;

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## Usage

### Backend API

The backend runs on `http://localhost:8000` and provides the following endpoints:

#### Customers
- `GET /api/customers/` - List all customers
- `POST /api/customers/` - Create new customer
- `GET /api/customers/{id}/` - Get customer details
- `PUT /api/customers/{id}/` - Update customer
- `DELETE /api/customers/{id}/` - Delete customer
- `GET /api/customers/search/` - Search customers
- `GET /api/customers/multiple_addresses/` - Get customers with multiple addresses
- `GET /api/customers/single_address/` - Get customers with single address

#### Addresses
- `GET /api/addresses/` - List all addresses
- `POST /api/addresses/` - Create new address
- `GET /api/addresses/{id}/` - Get address details
- `PUT /api/addresses/{id}/` - Update address
- `DELETE /api/addresses/{id}/` - Delete address
- `POST /api/addresses/{id}/set_primary/` - Set as primary address

#### Orders
- `GET /api/orders/` - List all orders
- `POST /api/orders/` - Create new order
- `GET /api/orders/{id}/` - Get order details
- `PUT /api/orders/{id}/` - Update order
- `DELETE /api/orders/{id}/` - Delete order

#### Payments
- `GET /api/payments/` - List all payments
- `POST /api/payments/` - Create new payment
- `GET /api/payments/{id}/` - Get payment details
- `PUT /api/payments/{id}/` - Update payment
- `DELETE /api/payments/{id}/` - Delete payment

### Frontend Application

The frontend runs on `http://localhost:3000` and provides:

#### Dashboard
- Overview of customers, addresses, orders, and payments
- Quick statistics and recent activity
- Quick action buttons

#### Customer Management
- **Customer List**: View, search, and filter all customers
- **Customer Detail**: Detailed view with addresses, orders, and payments
- **Customer Form**: Create and edit customer information
- **Address Management**: Add, edit, and manage customer addresses

#### Advanced Features
- **Search**: Global search across all entities
- **Filtering**: Advanced filtering by multiple criteria
- **Pagination**: Efficient data loading
- **Responsive Design**: Works on mobile and desktop
- **Real-time Updates**: Live data synchronization

## API Features

### Filtering and Search
All list endpoints support:
- **Search**: Full-text search across relevant fields
- **Filtering**: Filter by specific field values
- **Ordering**: Sort by any field (ascending/descending)
- **Pagination**: Limit results and navigate pages

### Example API Calls

```bash
# Get customers with pagination
GET /api/customers/?page=1&page_size=20

# Search customers
GET /api/customers/search/?q=john

# Filter customers by city
GET /api/customers/?city=New York

# Get customers with multiple addresses
GET /api/customers/multiple_addresses/

# Filter addresses by customer
GET /api/addresses/?customer=1

# Get orders by status
GET /api/orders/?status=pending
```

## Database Schema

### Customers Table
- `id`: Primary key
- `first_name`: Customer's first name
- `last_name`: Customer's last name
- `email`: Unique email address
- `phone`: Phone number
- `is_active`: Active status
- `date_created`: Creation timestamp
- `date_updated`: Last update timestamp

### Addresses Table
- `id`: Primary key
- `customer`: Foreign key to Customer
- `address_type`: Type of address (home, work, billing, shipping, other)
- `street_address`: Street address
- `city`: City
- `state`: State/Province
- `postal_code`: Postal/ZIP code
- `country`: Country
- `is_primary`: Primary address flag
- `date_created`: Creation timestamp
- `date_updated`: Last update timestamp

### Orders Table
- `id`: Primary key
- `customer`: Foreign key to Customer
- `order_number`: Unique order number
- `status`: Order status (pending, processing, shipped, delivered, cancelled, returned)
- `total_amount`: Order total amount
- `shipping_address`: Foreign key to Address
- `billing_address`: Foreign key to Address
- `order_date`: Order date
- `delivery_date`: Delivery date
- `notes`: Order notes

### Payments Table
- `id`: Primary key
- `customer`: Foreign key to Customer
- `order`: Foreign key to Order (optional)
- `payment_method`: Payment method (credit_card, debit_card, paypal, bank_transfer, cash, check, other)
- `amount`: Payment amount
- `status`: Payment status (pending, completed, failed, refunded, cancelled)
- `transaction_id`: Unique transaction ID
- `payment_date`: Payment date
- `notes`: Payment notes

## Development

### Backend Development

```bash
# Run tests
python manage.py test

# Create new migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Run development server
python manage.py runserver
```

### Frontend Development

```bash
# Install new dependencies
npm install package-name

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

### Backend Deployment

1. Set up production database
2. Configure environment variables
3. Run migrations
4. Collect static files
5. Deploy to your preferred hosting service

### Frontend Deployment

1. Build the application: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure API base URL for production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.





