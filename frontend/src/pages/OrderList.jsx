import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  ShoppingBag,
  User,
  Calendar,
  DollarSign
} from 'lucide-react'
import { useQuery } from 'react-query'
import { orderAPI } from '../services/api'
import { formatDate, formatCurrency, debounce } from '../utils/helpers'

const OrderList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    customer: '',
    status: '',
    order_date: '',
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState('-order_date')

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((term) => {
      setSearchTerm(term)
      setCurrentPage(1)
    }, 300),
    []
  )

  // Build query parameters
  const queryParams = {
    page: currentPage,
    ordering: sortBy,
    ...Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== '')
    ),
  }

  if (searchTerm) {
    queryParams.search = searchTerm
  }

  const { data, isLoading, error } = useQuery(
    ['orders', queryParams],
    () => orderAPI.getOrders(queryParams),
    {
      keepPreviousData: true,
    }
  )

  const orders = data?.data?.results || []
  const totalPages = Math.ceil((data?.data?.count || 0) / 20)

  const handleSearch = (e) => {
    debouncedSearch(e.target.value)
  }

  const handleFilterChange = (key, value) => {
    if (key === 'customer') {
      const trimmed = value.trim()
      // If numeric, treat as customer ID filter; otherwise, use search term
      if (/^\d+$/.test(trimmed)) {
        setFilters(prev => ({ ...prev, customer: trimmed }))
      } else {
        setFilters(prev => ({ ...prev, customer: '' }))
        setSearchTerm(trimmed)
      }
      setCurrentPage(1)
      return
    }
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setFilters({
      customer: '',
      status: '',
      order_date: '',
    })
    setSearchTerm('')
    setCurrentPage(1)
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== '') || searchTerm

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'badge-warning', text: 'Pending' },
      processing: { class: 'badge-primary', text: 'Processing' },
      shipped: { class: 'badge-primary', text: 'Shipped' },
      delivered: { class: 'badge-success', text: 'Delivered' },
      cancelled: { class: 'badge-danger', text: 'Cancelled' },
      returned: { class: 'badge-gray', text: 'Returned' },
    }
    
    const config = statusConfig[status] || { class: 'badge-gray', text: status }
    return <span className={`badge ${config.class}`}>{config.text}</span>
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-body text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading orders</h3>
          <p className="text-gray-500">There was an error loading the order data. Please try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-600">Manage customer orders</p>
        </div>
        <Link
          to="/orders/new"
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add Order
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="card-body">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search orders by number, customer..."
                className="form-input pl-10"
                onChange={handleSearch}
                defaultValue={searchTerm}
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="form-label">Customer ID</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter customer ID or name"
                  value={filters.customer}
                  onChange={(e) => handleFilterChange('customer', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Status</label>
                <select
                  className="form-input form-select"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="returned">Returned</option>
                </select>
              </div>

              <div>
                <label className="form-label">Order Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.order_date}
                  onChange={(e) => handleFilterChange('order_date', e.target.value)}
                />
              </div>
            </div>

            {/* Filter Actions */}
            {hasActiveFilters && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Filters applied</span>
                </div>
                <button
                  onClick={clearFilters}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              {isLoading ? 'Loading...' : `${data?.data?.count || 0} orders found`}
            </h3>
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Sort by:</label>
              <select
                className="form-input form-select text-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="-order_date">Newest first</option>
                <option value="order_date">Oldest first</option>
                <option value="total_amount">Amount Low to High</option>
                <option value="-total_amount">Amount High to Low</option>
                <option value="status">Status A-Z</option>
                <option value="-status">Status Z-A</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card-body p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="spinner" />
            </div>
          ) : orders.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {orders.map((order) => (
                <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                          <ShoppingBag className="h-6 w-6 text-purple-600" />
                        </div>
                      </div>

                      {/* Order Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="text-lg font-medium text-gray-900">
                            Order #{order.order_number}
                          </h4>
                          {getStatusBadge(order.status)}
                        </div>
                        
                        <div className="space-y-1">
                          <p className="text-gray-600">
                            <User className="inline h-4 w-4 mr-1" />
                            {order.customer_name || 'Unknown Customer'}
                          </p>
                          <p className="text-gray-600">
                            <DollarSign className="inline h-4 w-4 mr-1" />
                            {formatCurrency(order.total_amount)}
                          </p>
                          <p className="text-sm text-gray-500">
                            <Calendar className="inline h-4 w-4 mr-1" />
                            Ordered on {formatDate(order.order_date)}
                          </p>
                          {order.delivery_date && (
                            <p className="text-sm text-gray-500">
                              <Calendar className="inline h-4 w-4 mr-1" />
                              Delivered on {formatDate(order.delivery_date)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/orders/${order.id}`}
                        className="btn btn-secondary btn-sm"
                        title="View order details"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/orders/${order.id}/edit`}
                        className="btn btn-secondary btn-sm"
                        title="Edit order"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete order #${order.order_number}?`)) {
                            // TODO: Implement delete order
                            console.log('Delete order:', order.id)
                          }
                        }}
                        className="btn btn-danger btn-sm"
                        title="Delete order"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <ShoppingBag className="h-12 w-12 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-500 mb-4">
                {hasActiveFilters 
                  ? 'Try adjusting your search criteria or clear the filters.'
                  : 'Get started by adding your first order.'
                }
              </p>
              {!hasActiveFilters && (
                <Link to="/orders/new" className="btn btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Order
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="card-footer">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="btn btn-secondary btn-sm"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="btn btn-secondary btn-sm"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default OrderList





