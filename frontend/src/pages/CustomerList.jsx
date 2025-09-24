import { useState, useMemo, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Users,
} from 'lucide-react'
import { useCustomers } from '../hooks/useCustomers'
import { useDeleteCustomer } from '../hooks/useCustomers'
import { formatDate, formatPhoneNumber, getInitials, debounce } from '../utils/helpers'

const CustomerList = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    is_active: '',
    city: '',
    state: '',
    postal_code: '',
    multiple_addresses: '',
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState('-date_created')

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((term) => {
      setSearchTerm(term)
      setCurrentPage(1)
      // keep URL in sync for deep-linking/share
      const next = new URLSearchParams(searchParams)
      if (term && term.length > 0) {
        next.set('search', term)
      } else {
        next.delete('search')
      }
      setSearchParams(next, { replace: true })
    }, 300),
    [searchParams, setSearchParams]
  )

  // Build query parameters
  const trimmedSearch = (searchTerm || '').trim()
  const queryParams = {
    page: currentPage,
    ordering: sortBy,
    ...Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== '')
    ),
  }

  if (trimmedSearch) {
    queryParams.search = trimmedSearch
  }

  const { data, isLoading, error } = useCustomers(queryParams)
  const deleteCustomerMutation = useDeleteCustomer()

  const customers = data?.data?.results || []
  const totalPages = Math.ceil((data?.data?.count || 0) / 20)

  const handleSearch = (e) => {
    debouncedSearch(e.target.value.trimStart())
  }

  // Sync initial state from URL (?search=...)
  useEffect(() => {
    const q = searchParams.get('search') || ''
    setSearchTerm(q)
  }, [searchParams])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      try {
        await deleteCustomerMutation.mutateAsync(id)
      } catch (error) {
        console.error('Delete failed:', error)
      }
    }
  }

  const clearFilters = () => {
    setFilters({
      is_active: '',
      city: '',
      state: '',
      postal_code: '',
      multiple_addresses: '',
    })
    setSearchTerm('')
    setCurrentPage(1)
    const next = new URLSearchParams(searchParams)
    next.delete('search')
    setSearchParams(next, { replace: true })
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== '') || trimmedSearch

  if (error) {
    return (
      <div className="card">
        <div className="card-body text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading customers</h3>
          <p className="text-gray-500">There was an error loading the customer data. Please try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-600">Manage your customer database</p>
        </div>
        <Link
          to="/customers/new"
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add Customer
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
                placeholder="Search customers by name, email, or phone..."
                className="form-input pl-10"
                onChange={handleSearch}
                value={searchTerm}
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="form-label">Status</label>
                <select
                  className="form-input form-select"
                  value={filters.is_active}
                  onChange={(e) => handleFilterChange('is_active', e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              <div>
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by city"
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">State</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by state"
                  value={filters.state}
                  onChange={(e) => handleFilterChange('state', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Postal Code</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by postal code"
                  value={filters.postal_code}
                  onChange={(e) => handleFilterChange('postal_code', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Addresses</label>
                <select
                  className="form-input form-select"
                  value={filters.multiple_addresses}
                  onChange={(e) => handleFilterChange('multiple_addresses', e.target.value)}
                >
                  <option value="">All</option>
                  <option value="true">Multiple</option>
                  <option value="false">Single</option>
                </select>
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
              {isLoading ? 'Loading...' : `${data?.data?.count || 0} customers found`}
            </h3>
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Sort by:</label>
              <select
                className="form-input form-select text-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="-date_created">Newest first</option>
                <option value="date_created">Oldest first</option>
                <option value="first_name">First Name A-Z</option>
                <option value="-first_name">First Name Z-A</option>
                <option value="last_name">Last Name A-Z</option>
                <option value="-last_name">Last Name Z-A</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card-body p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="spinner" />
            </div>
          ) : customers.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {customers.map((customer) => (
                <div key={customer.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {/* Avatar */}
                      <div className="flex-shrink-0">
                        <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-lg font-medium text-primary-700">
                            {getInitials(customer.first_name, customer.last_name)}
                          </span>
                        </div>
                      </div>

                      {/* Customer Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-lg font-medium text-gray-900 truncate">
                            {customer.first_name} {customer.last_name}
                          </h4>
                          {customer.is_active ? (
                            <span className="badge badge-success">Active</span>
                          ) : (
                            <span className="badge badge-gray">Inactive</span>
                          )}
                        </div>
                        
                        <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Mail className="h-4 w-4" />
                            <span>{customer.email}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Phone className="h-4 w-4" />
                            <span>{formatPhoneNumber(customer.phone)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4" />
                            <span>{customer.address_count} address{customer.address_count !== 1 ? 'es' : ''}</span>
                          </div>
                        </div>

                        <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>Created {formatDate(customer.date_created)}</span>
                          </div>
                          {customer.has_multiple_addresses && (
                            <span className="badge badge-warning">Multiple Addresses</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/customers/${customer.id}`}
                        className="btn btn-secondary btn-sm"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/customers/${customer.id}/edit`}
                        className="btn btn-secondary btn-sm"
                        title="Edit customer"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(customer.id, `${customer.first_name} ${customer.last_name}`)}
                        className="btn btn-danger btn-sm"
                        title="Delete customer"
                        disabled={deleteCustomerMutation.isLoading}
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
              <Users className="h-12 w-12 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
              <p className="text-gray-500 mb-4">
                {hasActiveFilters 
                  ? 'Try adjusting your search criteria or clear the filters.'
                  : 'Get started by adding your first customer.'
                }
              </p>
              {!hasActiveFilters && (
                <Link to="/customers/new" className="btn btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Customer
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

export default CustomerList

