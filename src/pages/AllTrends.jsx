import { useState, useEffect } from 'react'
import { collection, query, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

function AllTrends() {
  const [trends, setTrends] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Escuchar todos los tweets en tiempo real
    const tweetsQuery = query(collection(db, 'tweets'))
    
    const unsubscribe = onSnapshot(tweetsQuery, (snapshot) => {
      const tweets = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))

      // Contar hashtags
      const hashtagCount = {}
      tweets.forEach(tweet => {
        if (tweet.hashtags && Array.isArray(tweet.hashtags)) {
          tweet.hashtags.forEach(hashtag => {
            const tag = hashtag.toLowerCase()
            hashtagCount[tag] = (hashtagCount[tag] || 0) + 1
          })
        }
      })

      // Convertir a array y ordenar por cantidad
      const trendsArray = Object.entries(hashtagCount)
        .map(([hashtag, count]) => ({
          hashtag,
          count,
          displayName: `#${hashtag}`
        }))
        .sort((a, b) => b.count - a.count)

      setTrends(trendsArray)
      setLoading(false)
    }, (error) => {
      console.error('Error al cargar tendencias:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)} M`
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)} K`
    }
    return num.toString()
  }

  const handleTrendClick = (hashtag) => {
    navigate(`/explore?hashtag=${hashtag}`)
  }

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="hover:bg-gray-900 rounded-full p-2 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold">Tendencias</h2>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500">Cargando tendencias...</div>
      ) : trends.length === 0 ? (
        <div className="p-8 text-center text-gray-500">No hay tendencias aún</div>
      ) : (
        <div className="divide-y divide-gray-800">
          {trends.map((trend, index) => (
            <div
              key={trend.hashtag}
              onClick={() => handleTrendClick(trend.hashtag)}
              className="hover:bg-gray-900/50 px-4 py-3 cursor-pointer transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 mb-1">
                    {index === 0 ? 'Tendencia' : `Tendencia ${index + 1}`} en Argentina
                  </p>
                  <p className="font-bold text-[15px] leading-5">{trend.displayName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatNumber(trend.count)} publicaciones
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    // Opción para más acciones
                  }}
                  className="text-gray-500 hover:text-blue-500 p-1 rounded-full hover:bg-gray-700 flex-shrink-0 ml-2"
                >
                  <span className="text-lg">⋯</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AllTrends

