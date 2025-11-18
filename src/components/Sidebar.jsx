import { Link, useLocation } from 'react-router-dom'
import { 
  HomeIcon, 
  MagnifyingGlassIcon, 
  BellIcon, 
  EnvelopeIcon,
  BookmarkIcon,
  UserIcon,
  EllipsisHorizontalCircleIcon,
  UserGroupIcon,
  ListBulletIcon,
  SparklesIcon
} from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'

function Sidebar() {
  const location = useLocation()
  const { currentUser, logout } = useAuth()

  const menuItems = [
    { icon: HomeIcon, label: 'Inicio', path: '/' },
    { icon: MagnifyingGlassIcon, label: 'Explorar', path: '/explore' },
    { icon: BellIcon, label: 'Notificaciones', path: '/notifications' },
    { icon: EnvelopeIcon, label: 'Mensajes', path: '/messages' },
    { icon: SparklesIcon, label: 'Grok', path: '/grok', disabled: true },
    { icon: ListBulletIcon, label: 'Listas', path: '/lists' },
    { icon: BookmarkIcon, label: 'Guardados', path: '/bookmarks' },
    { icon: UserGroupIcon, label: 'Comunidades', path: '/communities' },
    { icon: UserIcon, label: 'Perfil', path: `/profile/${currentUser?.uid}` },
    { icon: EllipsisHorizontalCircleIcon, label: 'Más opciones', path: '/more' },
  ]

  return (
    <aside className="hidden lg:flex w-64 p-4 flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Twitter</h1>
      </div>

      {/* Menú */}
      <nav className="flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          const isDisabled = item.disabled
          
          if (isDisabled) {
            return (
              <div
                key={item.path}
                className={`flex items-center gap-4 px-4 py-3 rounded-full mb-2 opacity-50 cursor-not-allowed ${
                  isActive ? 'bg-gray-900' : ''
                }`}
                title="Próximamente"
              >
                <Icon className="w-6 h-6" />
                <span className="text-lg">{item.label}</span>
              </div>
            )
          }
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-full mb-2 hover:bg-gray-900 transition-colors ${
                isActive ? 'bg-gray-900' : ''
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-lg">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Botón de Tweet */}
      <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-full w-full mb-4 transition-colors">
        Twittear
      </button>

      {/* Usuario */}
      {currentUser && (
        <div className="flex items-center gap-3 p-3 rounded-full hover:bg-gray-900 cursor-pointer">
          <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
            {currentUser.photoURL ? (
              <img src={currentUser.photoURL} alt="avatar" className="w-10 h-10 rounded-full" />
            ) : (
              <span className="text-lg">{currentUser.email?.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="flex-1">
            <p className="font-semibold">{currentUser.displayName || 'Usuario'}</p>
            <p className="text-sm text-gray-500">@{currentUser.email?.split('@')[0]}</p>
          </div>
          <button onClick={logout} className="text-gray-500 hover:text-white">
            Salir
          </button>
        </div>
      )}
    </aside>
  )
}

export default Sidebar



