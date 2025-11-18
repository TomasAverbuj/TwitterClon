import { useState, useEffect } from 'react'
import { doc, getDoc, collection, query, where, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import Tweet from '../components/Tweet'
import CommentModal from '../components/CommentModal'
import CreateTweet from '../components/CreateTweet'

function TweetDetail() {
  const { tweetId } = useParams()
  const navigate = useNavigate()
  const [tweet, setTweet] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingComments, setLoadingComments] = useState(true)
  const [selectedTweet, setSelectedTweet] = useState(null)

  useEffect(() => {
    if (!tweetId) return

    // Cargar el tweet principal
    const loadTweet = async () => {
      try {
        const tweetDoc = await getDoc(doc(db, 'tweets', tweetId))
        if (tweetDoc.exists()) {
          const data = tweetDoc.data()
          setTweet({
            id: tweetDoc.id,
            ...data,
            likes: data.likes || 0,
            retweets: data.retweets || 0,
            comments: data.comments || 0,
            likedBy: data.likedBy || [],
            hashtags: data.hashtags || [],
            mentions: data.mentions || []
          })
        } else {
          setTweet(null)
        }
        setLoading(false)
      } catch (error) {
        console.error('Error al cargar tweet:', error)
        setLoading(false)
      }
    }

    loadTweet()
  }, [tweetId])

  useEffect(() => {
    if (!tweetId) return

    setLoadingComments(true)
    
    // Cargar comentarios de ambas fuentes:
    // 1. Tweets con parentId (nuevo sistema)
    // 2. Colección comments con tweetId (sistema antiguo)
    
    let tweetsComments = []
    let oldComments = []

    const combineAndSetComments = () => {
      // Combinar ambos tipos de comentarios
      const combined = [...tweetsComments, ...oldComments]
      
      // Eliminar duplicados por ID
      const unique = combined.filter((comment, index, self) => 
        index === self.findIndex(c => c.id === comment.id)
      )
      
      // Ordenar por fecha (más recientes primero)
      unique.sort((a, b) => {
        const aTime = a.createdAt?.seconds || a.createdAt?.toMillis?.() || (a.createdAt ? new Date(a.createdAt).getTime() : 0) || 0
        const bTime = b.createdAt?.seconds || b.createdAt?.toMillis?.() || (b.createdAt ? new Date(b.createdAt).getTime() : 0) || 0
        return bTime - aTime
      })
      
      setComments(unique)
      setLoadingComments(false)
    }

    // Cargar comentarios de tweets (nuevo sistema)
    const tweetsQuery = query(
      collection(db, 'tweets'),
      where('parentId', '==', tweetId)
    )

    const unsubscribeTweets = onSnapshot(
      tweetsQuery,
      (snapshot) => {
        tweetsComments = snapshot.docs.map(doc => {
          const data = doc.data()
          return {
            id: doc.id,
            ...data,
            likes: data.likes || 0,
            retweets: data.retweets || 0,
            comments: data.comments || 0,
            likedBy: data.likedBy || [],
            hashtags: data.hashtags || [],
            mentions: data.mentions || []
          }
        })
        combineAndSetComments()
      },
      (error) => {
        console.error('Error al cargar comentarios de tweets:', error)
        combineAndSetComments()
      }
    )

    // Cargar comentarios antiguos de la colección comments
    const commentsQuery = query(
      collection(db, 'comments'),
      where('tweetId', '==', tweetId)
    )

    const unsubscribeComments = onSnapshot(
      commentsQuery,
      (snapshot) => {
        oldComments = snapshot.docs.map(doc => {
          const data = doc.data()
          // Convertir formato de comments a formato de tweets para compatibilidad
          return {
            id: doc.id,
            content: data.content || '',
            imageUrl: data.imageUrl || null,
            userId: data.userId,
            username: data.username,
            displayName: data.displayName,
            userAvatar: data.userAvatar || null,
            likes: data.likes || 0,
            retweets: 0,
            comments: 0,
            likedBy: data.likedBy || [],
            hashtags: [],
            mentions: [],
            createdAt: data.createdAt,
            parentId: tweetId
          }
        })
        combineAndSetComments()
      },
      (error) => {
        console.error('Error al cargar comentarios antiguos:', error)
        combineAndSetComments()
      }
    )

    return () => {
      unsubscribeTweets()
      unsubscribeComments()
    }
  }, [tweetId])

  if (loading) {
    return (
      <div>
        <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="hover:bg-gray-900 rounded-full p-2 transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold">Tweet</h2>
          </div>
        </div>
        <div className="p-8 text-center text-gray-500">Cargando tweet...</div>
      </div>
    )
  }

  if (!tweet) {
    return (
      <div>
        <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="hover:bg-gray-900 rounded-full p-2 transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold">Tweet</h2>
          </div>
        </div>
        <div className="p-8 text-center text-gray-500">Tweet no encontrado</div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-3 sm:p-4 z-10">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={() => navigate(-1)}
            className="hover:bg-gray-900 rounded-full p-2 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <h2 className="text-lg sm:text-xl font-bold">Tweet</h2>
        </div>
      </div>

      {/* Tweet principal */}
      <Tweet 
        tweet={tweet} 
        onCommentClick={setSelectedTweet}
      />

      {/* Formulario para responder */}
      <div className="border-b border-gray-800 px-3 sm:px-4 py-3">
        <CreateTweet parentId={tweetId} placeholder="Twittea tu respuesta" />
      </div>

      {/* Comentarios */}
      <div>
        {loadingComments ? (
          <div className="p-6 sm:p-8 text-center text-gray-500 text-sm sm:text-base">Cargando respuestas...</div>
        ) : comments.length === 0 ? (
          <div className="p-6 sm:p-8 text-center text-gray-500 text-sm sm:text-base">
            Sé el primero en responder
          </div>
        ) : (
          comments.map(comment => (
            <Tweet 
              key={comment.id} 
              tweet={comment} 
              onCommentClick={setSelectedTweet}
            />
          ))
        )}
      </div>

      {/* Modal de comentario */}
      {selectedTweet && (
        <CommentModal 
          tweet={selectedTweet} 
          onClose={() => setSelectedTweet(null)}
        />
      )}
    </div>
  )
}

export default TweetDetail

