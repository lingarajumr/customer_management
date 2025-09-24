import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import { 
  Users, 
  MapPin, 
  ShoppingBag, 
  CreditCard, 
  Plus,
  TrendingUp,
  AlertCircle
} from 'lucide-react'
import { customerAPI } from '../services/api'
import { formatCurrency, formatDate } from '../utils/helpers'

const Dashboard = () => {
  // Fetch dashboard data
  const { data: customersData, isLoading: customersLoading } = useQuery(
    'dashboard-customers',
    () => customerAPI.getCustomers({ page_size: 5 })
  )

  const { data: addressesData, isLoading: addressesLoading } = useQuery(
    'dashboard-addresses',
    () => customerAPI.getCustomers({ multiple_addresses: 'true', page_size: 5 })
  )

  const { data: ordersData, isLoading: ordersLoading } = useQuery(
    'dashboard-orders',
    () => customerAPI.getCustomers({ page_size: 5 })
  )

  const { data: paymentsData, isLoading: paymentsLoading } = useQuery(
    'dashboard-payments',
    () => customerAPI.getCustomers({ page_size: 5 })
  )

  const stats = [
    {
      name: 'Total Customers',
      value: customersData?.data?.count || 0,
      icon: Users,
      color: 'bg-blue-500',
      href: '/customers',
    },
    {
      name: 'Multiple Addresses',
      value: addressesData?.data?.count || 0,
      icon: MapPin,
      color: 'bg-green-500',
      href: '/addresses',
    },
    {
      name: 'Total Orders',
      value: ordersData?.data?.count || 0,
      icon: ShoppingBag,
      color: 'bg-purple-500',
      href: '/orders',
    },
    {
      name: 'Total Payments',
      value: paymentsData?.data?.count || 0,
      icon: CreditCard,
      color: 'bg-orange-500',
      href: '/payments',
    },
  ]

  const recentCustomers = customersData?.data?.results || []
  const customersWithMultipleAddresses = addressesData?.data?.results || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome to your customer management system</p>
        </div>
        <Link
          to="/customers/new"
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.name}
              to={stat.href}
              className="card hover:shadow-md transition-shadow"
            >
              <div className="card-body">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 p-3 rounded-md ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Customers */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Recent Customers</h3>
              <Link
                to="/customers"
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                View all
              </Link>
            </div>
          </div>
          <div className="card-body">
            {customersLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="spinner" />
              </div>
            ) : recentCustomers.length > 0 ? (
              <div className="space-y-4">
                {recentCustomers.map((customer) => (
                  <div key={customer.id} className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-700">
                          {customer.first_name?.[0]}{customer.last_name?.[0]}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {customer.first_name} {customer.last_name}
                      </p>
                      <p className="text-sm text-gray-500 truncate">{customer.email}</p>
                    </div>
                    <div className="flex-shrink-0">
                      <span className="text-xs text-gray-500">
                        {formatDate(customer.date_created)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Users className="h-12 w-12 text-gray-400" />
                <p className="text-gray-500">No customers found</p>
              </div>
            )}
          </div>
        </div>

        {/* Customers with Multiple Addresses */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Multiple Addresses</h3>
              <Link
                to="/addresses"
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                View all
              </Link>
            </div>
          </div>
          <div className="card-body">
            {addressesLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="spinner" />
              </div>
            ) : customersWithMultipleAddresses.length > 0 ? (
              <div className="space-y-4">
                {customersWithMultipleAddresses.map((customer) => (
                  <div key={customer.id} className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <MapPin className="h-5 w-5 text-green-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {customer.first_name} {customer.last_name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {customer.address_count} addresses
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <span className="badge badge-success">
                        {customer.address_count} addresses
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <MapPin className="h-12 w-12 text-gray-400" />
                <p className="text-gray-500">No customers with multiple addresses</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/customers/new"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-shrink-0">
                <Plus className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Add Customer</p>
                <p className="text-sm text-gray-500">Create a new customer record</p>
              </div>
            </Link>

            <Link
              to="/customers"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-shrink-0">
                <Users className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">View Customers</p>
                <p className="text-sm text-gray-500">Browse all customers</p>
              </div>
            </Link>

            <Link
              to="/addresses"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-shrink-0">
                <MapPin className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Manage Addresses</p>
                <p className="text-sm text-gray-500">View and edit addresses</p>
              </div>
            </Link>

            <Link
              to="/orders"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-shrink-0">
                <ShoppingBag className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">View Orders</p>
                <p className="text-sm text-gray-500">Browse order history</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
