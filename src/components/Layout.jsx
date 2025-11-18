import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import RightSidebar from './RightSidebar'
import MobileNavBar from './MobileNavBar'
import MobileSidebar from './MobileSidebar'
import CreateTweetModal from './CreateTweetModal'
import { Bars3Icon, PlusIcon } from '@heroicons/react/24/outline'

function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [createTweetModalOpen, setCreateTweetModalOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-black text-white">
      {/* Sidebar izquierdo - Desktop */}
      <Sidebar />
      
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="fixed top-4 left-4 z-30 lg:hidden bg-black/80 backdrop-blur-sm rounded-full p-2 hover:bg-gray-900 transition-colors"
      >
        <Bars3Icon className="w-6 h-6" />
      </button>

      {/* Mobile Sidebar */}
      <MobileSidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      
      {/* Contenido principal */}
      <main className="flex-1 border-x border-gray-800 min-h-screen pb-16 lg:pb-0">
        <Outlet />
      </main>
      
      {/* Sidebar derecho - Desktop */}
      <RightSidebar />
      
      {/* Navegación móvil inferior */}
      <MobileNavBar />
      
      {/* Botón flotante para crear tweet en mobile */}
      <button
        onClick={() => setCreateTweetModalOpen(true)}
        className="fixed bottom-20 right-4 lg:hidden bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-2xl z-40 transition-all hover:scale-110 active:scale-95"
        aria-label="Crear tweet"
      >
        <PlusIcon className="w-6 h-6" />
      </button>

      {/* Modal para crear tweet */}
      <CreateTweetModal 
        isOpen={createTweetModalOpen}
        onClose={() => setCreateTweetModalOpen(false)}
      />
    </div>
  )
}

export default Layout



