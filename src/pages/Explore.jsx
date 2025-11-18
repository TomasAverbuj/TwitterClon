import { useState, useEffect } from 'react'
import { collection, query, getDocs, limit, where, onSnapshot, orderBy } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import Tweet from '../components/Tweet'
import CommentModal from '../components/CommentModal'

function Explore() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const hashtagFilter = searchParams.get('hashtag')
  
  const [users, setUsers] = useState([])
  const [tweets, setTweets] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingTweets, setLoadingTweets] = useState(false)
  const [selectedTweet, setSelectedTweet] = useState(null)

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    if (hashtagFilter) {
      const unsubscribe = loadTweetsByHashtag(hashtagFilter)
      return () => {
        if (unsubscribe) unsubscribe()
      }
    } else {
      setTweets([])
      setLoadingTweets(false)
    }
  }, [hashtagFilter])

  const loadTweetsByHashtag = (hashtag) => {
    setLoadingTweets(true)
    const tweetsQuery = query(collection(db, 'tweets'))
    
    const unsubscribe = onSnapshot(tweetsQuery, (snapshot) => {
      const allTweets = snapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          likes: data.likes || 0,
          retweets: data.retweets || 0,
          comments: data.comments || 0,
          likedBy: data.likedBy || [],
          hashtags: data.hashtags || []
        }
      })

      // Filtrar tweets que contengan el hashtag
      const filteredTweets = allTweets.filter(tweet => {
        if (!tweet.hashtags || !Array.isArray(tweet.hashtags)) return false
        return tweet.hashtags.some(tag => tag.toLowerCase() === hashtag.toLowerCase())
      })

      // Ordenar por fecha
      filteredTweets.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0
        const bTime = b.createdAt?.seconds || 0
        return bTime - aTime
      })

      setTweets(filteredTweets)
      setLoadingTweets(false)
    }, (error) => {
      console.error('Error al cargar tweets:', error)
      setLoadingTweets(false)
    })

    return () => unsubscribe()
  }

  const loadUsers = async () => {
    try {
      const usersQuery = query(collection(db, 'users'), limit(20))
      const snapshot = await getDocs(usersQuery)
      const usersData = snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        .filter(user => user.id !== currentUser?.uid) // Excluir usuario actual
      
      setUsers(usersData)
      setLoading(false)
    } catch (error) {
      console.error('Error al cargar usuarios:', error)
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user => {
    if (!searchTerm) return true
    const search = searchTerm.toLowerCase()
    return (
      user.displayName?.toLowerCase().includes(search) ||
      user.username?.toLowerCase().includes(search) ||
      user.email?.toLowerCase().includes(search)
    )
  })

  return (
    <div>
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-3 sm:p-4 z-10">
        <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">
          {hashtagFilter ? `#${hashtagFilter}` : 'Explorar'}
        </h2>
        
        {/* Barra de búsqueda */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={hashtagFilter ? `Buscar en #${hashtagFilter}...` : "Buscar usuarios o hashtags..."}
            className="w-full bg-gray-900 border border-gray-800 rounded-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-3 text-sm sm:text-base text-white outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Tweets filtrados por hashtag */}
      {hashtagFilter && (
        <div>
          {loadingTweets ? (
            <div className="p-8 text-center text-gray-500">Cargando tweets...</div>
          ) : tweets.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No hay tweets con #{hashtagFilter}
            </div>
          ) : (
            tweets.map(tweet => (
              <Tweet 
                key={tweet.id} 
                tweet={tweet} 
                onCommentClick={setSelectedTweet}
              />
            ))
          )}
        </div>
      )}

      {/* Usuarios (solo si no hay filtro de hashtag) */}
      {!hashtagFilter && (
        <div className="p-4">
          <h3 className="text-lg font-bold mb-4">Usuarios</h3>
        
        {loading ? (
          <div className="text-center text-gray-500 py-8">Cargando usuarios...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            {searchTerm ? 'No se encontraron usuarios' : 'No hay usuarios disponibles'}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredUsers.map(user => (
              <div
                key={user.id}
                className="w-full p-4 border border-gray-800 rounded-lg hover:bg-gray-900 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => navigate(`/profile/${user.id}`)}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                        {user.avatar ? (
                          <img src={user.avatar} alt="avatar" className="w-12 h-12 rounded-full" />
                        ) : (
                          <span className="text-lg">
                            {user.displayName?.charAt(0) || user.username?.charAt(0) || 'U'}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{user.displayName || 'Usuario'}</p>
                        <p className="text-sm text-gray-500">@{user.username || user.email?.split('@')[0]}</p>
                        {user.bio && (
                          <p className="text-sm text-gray-400 mt-1 line-clamp-2">{user.bio}</p>
                        )}
                        <div className="flex gap-4 mt-2 text-sm text-gray-500">
                          <span>{user.followingCount || 0} Siguiendo</span>
                          <span>{user.followersCount || 0} Seguidores</span>
                        </div>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/messages?user=${user.id}`)
                    }}
                    className="px-4 py-2 border border-gray-800 rounded-full font-semibold hover:bg-gray-800 transition-colors whitespace-nowrap"
                  >
                    Mensaje
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        </div>
      )}

      {selectedTweet && (
        <CommentModal 
          tweet={selectedTweet} 
          onClose={() => setSelectedTweet(null)}
        />
      )}
    </div>
  )
}

export default Explore

