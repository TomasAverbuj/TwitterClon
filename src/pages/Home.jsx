import { useState, useEffect } from 'react'
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase/config'
import CreateTweet from '../components/CreateTweet'
import Tweet from '../components/Tweet'
import CommentModal from '../components/CommentModal'

function Home() {
  const [tweets, setTweets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTweet, setSelectedTweet] = useState(null)

  useEffect(() => {
    // Intentar con orderBy, si falla usar sin ordenar
    let q
    try {
      q = query(collection(db, 'tweets'), orderBy('createdAt', 'desc'))
    } catch (error) {
      // Si falla el índice, usar sin ordenar
      q = query(collection(db, 'tweets'))
    }
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tweetsData = snapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          // Asegurar que los campos opcionales tengan valores por defecto
          likes: data.likes || 0,
          retweets: data.retweets || 0,
          comments: data.comments || 0,
          likedBy: data.likedBy || [],
          hashtags: data.hashtags || [],
          mentions: data.mentions || []
        }
      })
      // Ordenar manualmente si no se pudo ordenar en la query
      const sortedTweets = tweetsData.sort((a, b) => {
        const aTime = a.createdAt?.seconds || a.createdAt?.toMillis?.() || 0
        const bTime = b.createdAt?.seconds || b.createdAt?.toMillis?.() || 0
        return bTime - aTime
      })
      setTweets(sortedTweets)
      setLoading(false)
    }, (error) => {
      console.error('Error al cargar tweets:', error)
      // Si falla con orderBy, intentar sin ordenar
      if (error.code === 'failed-precondition') {
        const qSimple = query(collection(db, 'tweets'))
        onSnapshot(qSimple, (snapshot) => {
          const tweetsData = snapshot.docs.map(doc => {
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
          const sorted = tweetsData.sort((a, b) => {
            const aTime = a.createdAt?.seconds || 0
            const bTime = b.createdAt?.seconds || 0
            return bTime - aTime
          })
          setTweets(sorted)
          setLoading(false)
        })
      } else {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  return (
    <div>
      {/* Header mejorado */}
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-3 sm:p-4 z-10">
        <h2 className="text-lg sm:text-xl font-bold">Inicio</h2>
      </div>
      
      {/* Crear tweet - Solo en desktop */}
      <div className="hidden lg:block">
        <CreateTweet />
      </div>
      
      {loading ? (
        <div className="p-6 sm:p-8 text-center text-gray-500 text-sm sm:text-base">Cargando tweets...</div>
      ) : tweets.length === 0 ? (
        <div className="p-6 sm:p-8 text-center text-gray-500 text-sm sm:text-base">No hay tweets aún. ¡Sé el primero en twittear!</div>
      ) : (
        tweets.map(tweet => (
          <Tweet 
            key={tweet.id} 
            tweet={tweet} 
            onCommentClick={setSelectedTweet}
          />
        ))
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

export default Home


