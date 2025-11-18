import { useState, useEffect } from 'react'
import { collection, query, onSnapshot, where, orderBy, limit } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useNavigate } from 'react-router-dom'

function Trends() {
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
        .slice(0, 3) // Solo top 3 en el sidebar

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

  if (loading) {
    return (
      <div className="bg-gray-900 rounded-2xl p-4 mb-4">
        <h2 className="text-xl font-bold mb-4">Tendencias para ti</h2>
        <div className="text-center text-gray-500 py-4">Cargando tendencias...</div>
      </div>
    )
  }

  if (trends.length === 0) {
    return (
      <div className="bg-gray-900 rounded-2xl p-4 mb-4">
        <h2 className="text-xl font-bold mb-4">Tendencias para ti</h2>
        <div className="text-center text-gray-500 py-4">No hay tendencias aún</div>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-4 mb-4">
      <h2 className="text-xl font-bold mb-3">Qué está pasando</h2>
      <div className="space-y-0">
        {trends.map((trend, index) => (
          <div
            key={trend.hashtag}
            onClick={() => handleTrendClick(trend.hashtag)}
            className="hover:bg-gray-800 px-3 py-2 rounded-lg cursor-pointer transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 mb-0.5">
                  {index === 0 ? 'Tendencia' : `Tendencia ${index + 1}`} en Argentina
                </p>
                <p className="font-bold text-[15px] leading-5 truncate">{trend.displayName}</p>
                <p className="text-xs text-gray-500 mt-0.5">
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
      {trends.length > 0 && (
        <button
          onClick={() => navigate('/trends')}
          className="text-blue-500 hover:text-blue-400 text-sm py-3 px-3 w-full text-left transition-colors"
        >
          Mostrar más
        </button>
      )}
    </div>
  )
}

export default Trends

