import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { 
  Edit, 
  Trash2, 
  ArrowLeft, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar,
  Plus,
  ShoppingBag,
  CreditCard,
  User
} from 'lucide-react'
import { useCustomer } from '../hooks/useCustomers'
import { useDeleteCustomer } from '../hooks/useCustomers'
import { formatDate, formatPhoneNumber, getInitials } from '../utils/helpers'

const CustomerDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  const { data: customerData, isLoading, error } = useCustomer(id)
  const deleteCustomerMutation = useDeleteCustomer()

  const customer = customerData?.data

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${customer?.first_name} ${customer?.last_name}? This action cannot be undone.`)) {
      try {
        await deleteCustomerMutation.mutateAsync(id)
        navigate('/customers')
      } catch (error) {
        console.error('Delete failed:', error)
      }
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="spinner" />
      </div>
    )
  }

  if (error || !customer) {
    return (
      <div className="card">
        <div className="card-body text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Customer not found</h3>
          <p className="text-gray-500 mb-4">The customer you're looking for doesn't exist or has been deleted.</p>
          <Link to="/customers" className="btn btn-primary">
            <ArrowLeft className="h-4 w-4" />
            Back to Customers
          </Link>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: User },
    { id: 'addresses', name: 'Addresses', icon: MapPin },
    { id: 'orders', name: 'Orders', icon: ShoppingBag },
    { id: 'payments', name: 'Payments', icon: CreditCard },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/customers"
            className="btn btn-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {customer.first_name} {customer.last_name}
            </h1>
            <p className="text-gray-600">Customer Details</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Link
            to={`/customers/${id}/edit`}
            className="btn btn-secondary"
          >
            <Edit className="h-4 w-4" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="btn btn-danger"
            disabled={deleteCustomerMutation.isLoading}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Customer Info Card */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-start space-x-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="h-20 w-20 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-700">
                  {getInitials(customer.first_name, customer.last_name)}
                </span>
              </div>
            </div>

            {/* Customer Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-3 mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  {customer.first_name} {customer.last_name}
                </h2>
                {customer.is_active ? (
                  <span className="badge badge-success">Active</span>
                ) : (
                  <span className="badge badge-gray">Inactive</span>
                )}
                {customer.has_multiple_addresses && (
                  <span className="badge badge-warning">Multiple Addresses</span>
                )}
              </div>

              <div className="table-container">
                <table className="table">
                  <tbody>
                    <tr>
                      <th scope="row">Full Name</th>
                      <td>{customer.first_name} {customer.last_name}</td>
                    </tr>
                    <tr>
                      <th scope="row">Email</th>
                      <td>{customer.email}</td>
                    </tr>
                    <tr>
                      <th scope="row">Phone</th>
                      <td>{formatPhoneNumber(customer.phone)}</td>
                    </tr>
                    <tr>
                      <th scope="row">Status</th>
                      <td>{customer.is_active ? 'Active' : 'Inactive'}</td>
                    </tr>
                    <tr>
                      <th scope="row">Addresses</th>
                      <td>{customer.address_count} address{customer.address_count !== 1 ? 'es' : ''}</td>
                    </tr>
                    <tr>
                      <th scope="row">Created</th>
                      <td>{formatDate(customer.date_created)}</td>
                    </tr>
                    <tr>
                      <th scope="row">Last Updated</th>
                      <td>{formatDate(customer.date_updated)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="card-body">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Summary</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Total Addresses</p>
                    <p className="text-2xl font-semibold text-gray-900">{customer.address_count}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Orders</p>
                    <p className="text-2xl font-semibold text-gray-900">{customer.orders?.length || 0}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500">Payments</p>
                    <p className="text-2xl font-semibold text-gray-900">{customer.payments?.length || 0}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Addresses</h3>
                <Link
                  to={`/customers/${id}/addresses/new`}
                  className="btn btn-primary btn-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add Address
                </Link>
              </div>

              {customer.addresses && customer.addresses.length > 0 ? (
                <div className="space-y-4">
                  {customer.addresses.map((address) => (
                    <div key={address.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium text-gray-900">
                              {address.get_address_type_display || address.address_type}
                            </h4>
                            {address.is_primary && (
                              <span className="badge badge-primary">Primary</span>
                            )}
                          </div>
                          <p className="text-gray-600">{address.street_address}</p>
                          <p className="text-gray-600">
                            {address.city}, {address.state} {address.postal_code}
                          </p>
                          <p className="text-gray-500 text-sm">{address.country}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/addresses/${address.id}/edit`}
                            className="btn btn-secondary btn-sm"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <MapPin className="h-12 w-12 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No addresses</h3>
                  <p className="text-gray-500 mb-4">This customer doesn't have any addresses yet.</p>
                  <Link
                    to={`/customers/${id}/addresses/new`}
                    className="btn btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    Add Address
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Orders</h3>
                <Link
                  to={`/customers/${id}/orders/new`}
                  className="btn btn-primary btn-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add Order
                </Link>
              </div>

              {customer.orders && customer.orders.length > 0 ? (
                <div className="space-y-4">
                  {customer.orders.map((order) => (
                    <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">Order #{order.order_number}</h4>
                          <p className="text-sm text-gray-500">
                            {formatDate(order.order_date)} • {order.status}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">${order.total_amount}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <ShoppingBag className="h-12 w-12 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No orders</h3>
                  <p className="text-gray-500 mb-4">This customer doesn't have any orders yet.</p>
                  <Link
                    to={`/customers/${id}/orders/new`}
                    className="btn btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    Add Order
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Payments</h3>
                <Link
                  to={`/customers/${id}/payments/new`}
                  className="btn btn-primary btn-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add Payment
                </Link>
              </div>

              {customer.payments && customer.payments.length > 0 ? (
                <div className="space-y-4">
                  {customer.payments.map((payment) => (
                    <div key={payment.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">Payment #{payment.transaction_id}</h4>
                          <p className="text-sm text-gray-500">
                            {formatDate(payment.payment_date)} • {payment.payment_method}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">${payment.amount}</p>
                          <span className={`badge ${
                            payment.status === 'completed' ? 'badge-success' :
                            payment.status === 'pending' ? 'badge-warning' :
                            'badge-danger'
                          }`}>
                            {payment.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <CreditCard className="h-12 w-12 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No payments</h3>
                  <p className="text-gray-500 mb-4">This customer doesn't have any payments yet.</p>
                  <Link
                    to={`/customers/${id}/payments/new`}
                    className="btn btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    Add Payment
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CustomerDetail

