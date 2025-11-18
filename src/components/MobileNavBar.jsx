import { Link, useLocation } from 'react-router-dom'
import { 
  HomeIcon, 
  MagnifyingGlassIcon, 
  BellIcon, 
  EnvelopeIcon,
  UserIcon
} from '@heroicons/react/24/outline'
import { 
  HomeIcon as HomeIconSolid, 
  MagnifyingGlassIcon as MagnifyingGlassIconSolid, 
  BellIcon as BellIconSolid, 
  EnvelopeIcon as EnvelopeIconSolid,
  UserIcon as UserIconSolid
} from '@heroicons/react/24/solid'
import { useAuth } from '../contexts/AuthContext'

function MobileNavBar() {
  const location = useLocation()
  const { currentUser } = useAuth()

  const menuItems = [
    { 
      icon: HomeIcon, 
      iconSolid: HomeIconSolid,
      label: 'Inicio', 
      path: '/',
      active: location.pathname === '/'
    },
    { 
      icon: MagnifyingGlassIcon, 
      iconSolid: MagnifyingGlassIconSolid,
      label: 'Explorar', 
      path: '/explore',
      active: location.pathname === '/explore'
    },
    { 
      icon: BellIcon, 
      iconSolid: BellIconSolid,
      label: 'Notificaciones', 
      path: '/notifications',
      active: location.pathname === '/notifications'
    },
    { 
      icon: EnvelopeIcon, 
      iconSolid: EnvelopeIconSolid,
      label: 'Mensajes', 
      path: '/messages',
      active: location.pathname === '/messages'
    },
    { 
      icon: UserIcon, 
      iconSolid: UserIconSolid,
      label: 'Perfil', 
      path: `/profile/${currentUser?.uid}`,
      active: location.pathname === `/profile/${currentUser?.uid}`
    },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800 z-50 lg:hidden">
      <div className="flex items-center justify-around h-16">
        {menuItems.map((item) => {
          const Icon = item.active ? item.iconSolid : item.icon
          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center flex-1 h-full hover:bg-gray-900 transition-colors"
            >
              <Icon className={`w-6 h-6 ${item.active ? 'text-white' : 'text-gray-500'}`} />
              <span className={`text-xs mt-1 ${item.active ? 'text-white' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default MobileNavBar

