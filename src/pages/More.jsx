import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { 
  Cog6ToothIcon, 
  MoonIcon, 
  SunIcon,
  ShieldCheckIcon,
  InformationCircleIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline'

function More() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    if (window.confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      await logout()
      navigate('/login')
    }
  }

  const menuItems = [
    {
      icon: Cog6ToothIcon,
      label: 'Configuración',
      onClick: () => alert('Configuración - Próximamente')
    },
    {
      icon: ShieldCheckIcon,
      label: 'Privacidad y seguridad',
      onClick: () => alert('Privacidad y seguridad - Próximamente')
    },
    {
      icon: InformationCircleIcon,
      label: 'Acerca de',
      onClick: () => alert('Twitter Clone - Proyecto educativo')
    },
    {
      icon: ArrowRightOnRectangleIcon,
      label: 'Cerrar sesión',
      onClick: handleLogout,
      danger: true
    }
  ]

  return (
    <div>
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10">
        <h2 className="text-xl font-bold">Más opciones</h2>
      </div>

      <div className="p-4">
        {/* Información del usuario */}
        {currentUser && (
          <div className="border-b border-gray-800 pb-4 mb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center">
                {currentUser.photoURL ? (
                  <img src={currentUser.photoURL} alt="avatar" className="w-16 h-16 rounded-full" />
                ) : (
                  <span className="text-2xl">{currentUser.email?.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div>
                <p className="font-bold text-lg">{currentUser.displayName || 'Usuario'}</p>
                <p className="text-gray-500">@{currentUser.email?.split('@')[0]}</p>
              </div>
            </div>
          </div>
        )}

        {/* Menú de opciones */}
        <div className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            return (
              <button
                key={index}
                onClick={item.onClick}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-full hover:bg-gray-900 transition-colors text-left ${
                  item.danger ? 'text-red-500 hover:text-red-600' : ''
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-lg">{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Información adicional */}
        <div className="mt-8 pt-8 border-t border-gray-800">
          <p className="text-sm text-gray-500 text-center">
            Twitter Clone - Proyecto educativo
          </p>
          <p className="text-xs text-gray-600 text-center mt-2">
            Versión 1.0.0
          </p>
        </div>
      </div>
    </div>
  )
}

export default More

