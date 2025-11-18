import { useState, useEffect } from 'react'
import { collection, query, where, onSnapshot, doc, getDoc, addDoc, deleteDoc, getDocs } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'
import Tweet from '../components/Tweet'
import CommentModal from '../components/CommentModal'

function Bookmarks() {
  const { currentUser } = useAuth()
  const [bookmarkedTweets, setBookmarkedTweets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTweet, setSelectedTweet] = useState(null)

  useEffect(() => {
    if (!currentUser) return

    // Cargar bookmarks del usuario
    const bookmarksQuery = query(
      collection(db, 'bookmarks'),
      where('userId', '==', currentUser.uid)
    )

    const unsubscribe = onSnapshot(bookmarksQuery, async (snapshot) => {
      const bookmarkDocs = snapshot.docs
      const tweetsData = []

      for (const bookmarkDoc of bookmarkDocs) {
        const bookmarkData = bookmarkDoc.data()
        const tweetId = bookmarkData.tweetId

        try {
          const tweetDoc = await getDoc(doc(db, 'tweets', tweetId))
          if (tweetDoc.exists()) {
            tweetsData.push({
              id: tweetDoc.id,
              ...tweetDoc.data(),
              bookmarkId: bookmarkDoc.id
            })
          }
        } catch (error) {
          console.error('Error al cargar tweet:', error)
        }
      }

      // Ordenar por fecha de creación del bookmark (más recientes primero)
      tweetsData.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0
        const bTime = b.createdAt?.seconds || 0
        return bTime - aTime
      })

      setBookmarkedTweets(tweetsData)
      setLoading(false)
    }, (error) => {
      console.error('Error al cargar bookmarks:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [currentUser])

  return (
    <div>
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10">
        <h2 className="text-xl font-bold">Guardados</h2>
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500">Cargando tweets guardados...</div>
      ) : bookmarkedTweets.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <p className="text-xl mb-2">No tienes tweets guardados</p>
          <p className="text-sm">Guarda tweets que te gusten para verlos aquí más tarde</p>
        </div>
      ) : (
        bookmarkedTweets.map(tweet => (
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

export default Bookmarks

