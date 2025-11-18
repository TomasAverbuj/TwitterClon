import { useState, useEffect, useRef } from 'react'
import { XMarkIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'

// Giphy API Key (obtén una gratis en https://developers.giphy.com/)
// IMPORTANTE: Reemplaza esta key con tu propia API key de Giphy
// 1. Ve a https://developers.giphy.com/
// 2. Crea una cuenta gratuita
// 3. Crea una nueva App
// 4. Copia tu API Key y reemplázala abajo
const GIPHY_API_KEY = 'YOUR_GIPHY_API_KEY' // ← Reemplaza con tu API key
const GIPHY_API_URL = 'https://api.giphy.com/v1/gifs'

function GifPicker({ onGifSelect, onClose }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [gifs, setGifs] = useState([])
  const [trendingGifs, setTrendingGifs] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('trending') // 'trending' or 'search'
  const searchInputRef = useRef(null)
  const searchTimeoutRef = useRef(null)

  useEffect(() => {
    loadTrendingGifs()
  }, [])

  const loadTrendingGifs = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`${GIPHY_API_URL}/trending?api_key=${GIPHY_API_KEY}&limit=20&rating=g`)
      const data = await response.json()
      setTrendingGifs(data.data || [])
    } catch (error) {
      console.error('Error al cargar GIFs trending:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const searchGifs = async (query) => {
    if (!query.trim()) {
      setGifs([])
      setActiveTab('trending')
      return
    }

    try {
      setIsLoading(true)
      setActiveTab('search')
      const response = await fetch(
        `${GIPHY_API_URL}/search?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(query)}&limit=20&rating=g`
      )
      const data = await response.json()
      setGifs(data.data || [])
    } catch (error) {
      console.error('Error al buscar GIFs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchTerm(value)

    // Debounce search
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    searchTimeoutRef.current = setTimeout(() => {
      if (value.trim()) {
        searchGifs(value)
      } else {
        setGifs([])
        setActiveTab('trending')
      }
    }, 500)
  }

  const handleGifClick = (gif) => {
    // Usar la URL del GIF original o el MP4
    const gifUrl = gif.images?.original?.url || gif.images?.downsized?.url
    onGifSelect(gifUrl)
  }

  const displayGifs = activeTab === 'trending' ? trendingGifs : gifs

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-black rounded-2xl w-full max-w-2xl max-h-[80vh] border border-gray-800 shadow-xl flex flex-col" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h3 className="text-lg font-bold">Buscar GIF</h3>
          <button
            onClick={onClose}
            className="hover:bg-gray-800 rounded-full p-1 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-800">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Buscar GIFs..."
              className="w-full bg-gray-900 border border-gray-800 rounded-full pl-10 pr-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* GIFs Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-500">Cargando GIFs...</div>
            </div>
          ) : displayGifs.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-500">
                {activeTab === 'search' ? 'No se encontraron GIFs' : 'Cargando GIFs populares...'}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {displayGifs.map((gif) => (
                <button
                  key={gif.id}
                  onClick={() => handleGifClick(gif)}
                  className="relative aspect-video rounded-lg overflow-hidden hover:opacity-80 transition-opacity border border-gray-800"
                >
                  <img
                    src={gif.images?.fixed_height?.url || gif.images?.downsized?.url}
                    alt={gif.title}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800 text-xs text-gray-500 text-center">
          Powered by <a href="https://giphy.com" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">GIPHY</a>
        </div>
      </div>
    </div>
  )
}

export default GifPicker

