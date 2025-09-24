import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { 
  Users,
  Home,
  MapPin,
  ShoppingBag,
  CreditCard,
  Search
} from 'lucide-react'

const Layout = ({ children }) => {
  const [globalSearch, setGlobalSearch] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Customers', href: '/customers', icon: Users },
    { name: 'Addresses', href: '/addresses', icon: MapPin },
    { name: 'Orders', href: '/orders', icon: ShoppingBag },
    { name: 'Payments', href: '/payments', icon: CreditCard },
  ]

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top navigation bar */}
      <header className="navbar shadow-sm">
        <div className="navbar-inner">
          <div className="brand">
            <span className="brand-logo" aria-hidden>👤</span>
            <span className="brand-text">Customer Management</span>
          </div>

          <nav className="nav-links">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`nav-link ${isActive(item.href) ? 'active' : ''}`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </nav>

          <div className="nav-search">
            <Search className="search-icon" />
            <input
              type="search"
              placeholder="Search customers, orders, payments..."
              className="search-input"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const term = globalSearch.trim()
                  navigate(term ? `/customers?search=${encodeURIComponent(term)}` : '/customers')
                }
              }}
            />
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  )
}

export default Layout

