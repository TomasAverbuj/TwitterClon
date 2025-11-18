import { useState, useEffect } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase/config'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import Tweet from './Tweet'
import CommentModal from './CommentModal'

// Función auxiliar para formatear números
function formatNumber(num) {
  if (!num || num === 0) return '0'
  if (num >= 1000000) {
    const millions = (num / 1000000).toFixed(1)
    if (millions.endsWith('.0')) {
      return `${parseInt(millions)} M`
    }
    return `${millions} M`
  } else if (num >= 1000) {
    return `${Math.floor(num / 1000)} mil`
  }
  return num.toString()
}

function ImageLightbox({ tweet, onClose }) {
  const [comments, setComments] = useState([])
  const [loadingComments, setLoadingComments] = useState(true)
  const [selectedTweet, setSelectedTweet] = useState(null)

  useEffect(() => {
    if (!tweet?.id) return

    const commentsQuery = query(
      collection(db, 'comments'),
      where('tweetId', '==', tweet.id),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(
      commentsQuery,
      (snapshot) => {
        const commentsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        setComments(commentsData)
        setLoadingComments(false)
      },
      (error) => {
        console.error('Error al cargar comentarios:', error)
        // Si falla con orderBy, intentar sin ordenar
        const simpleQuery = query(
          collection(db, 'comments'),
          where('tweetId', '==', tweet.id)
        )
        onSnapshot(simpleQuery, (snapshot) => {
          const commentsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
          // Ordenar manualmente
          commentsData.sort((a, b) => {
            const aTime = a.createdAt?.seconds || 0
            const bTime = b.createdAt?.seconds || 0
            return bTime - aTime
          })
          setComments(commentsData)
          setLoadingComments(false)
        })
      }
    )

    return () => unsubscribe()
  }, [tweet?.id])

  // Cerrar con tecla ESC
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const formatDate = (timestamp) => {
    if (!timestamp?.seconds) return 'hace un momento'
    const date = new Date(timestamp.seconds * 1000)
    return formatDistanceToNow(date, { addSuffix: true, locale: es })
  }

  if (!tweet) return null

  return (
    <div 
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center overflow-hidden"
      onClick={onClose}
    >
      <div 
        className="w-full h-full flex flex-col lg:flex-row bg-black"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Imagen - Lado izquierdo o arriba en mobile */}
        <div className="flex-1 flex items-center justify-center p-2 sm:p-4 overflow-hidden bg-black">
          {tweet.imageUrl && (
            <img 
              src={tweet.imageUrl} 
              alt="Tweet" 
              className="max-w-full max-h-full object-contain"
            />
          )}
          {tweet.gifUrl && (
            <img 
              src={tweet.gifUrl} 
              alt="GIF" 
              className="max-w-full max-h-full object-contain"
            />
          )}
        </div>

        {/* Contenido del tweet y respuestas - Lado derecho o abajo en mobile */}
        <div className="w-full lg:w-[400px] xl:w-[500px] border-t lg:border-t-0 lg:border-l border-gray-800 flex flex-col h-full max-h-[50vh] lg:max-h-full overflow-hidden">
          {/* Header con botón cerrar */}
          <div className="sticky top-0 bg-black border-b border-gray-800 p-3 sm:p-4 flex items-center justify-between z-10">
            <h2 className="text-lg sm:text-xl font-bold">Tweet</h2>
            <button
              onClick={onClose}
              className="hover:bg-gray-800 rounded-full p-2 transition-colors"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto">
            {/* Tweet simplificado (sin imagen) */}
            <div className="border-b border-gray-800 px-4 py-3">
              <div className="flex gap-3">
                {/* Avatar */}
                <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {tweet.userAvatar ? (
                    <img 
                      src={tweet.userAvatar} 
                      alt="avatar" 
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-lg text-gray-300">
                      {tweet.username?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  )}
                </div>

                {/* Contenido */}
                <div className="flex-1 min-w-0">
                  {/* Header con nombre, username, fecha */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-[15px] leading-5 text-white">
                      {tweet.displayName || tweet.username}
                    </span>
                    <span className="text-gray-500 text-[15px] leading-5">
                      @{tweet.username}
                    </span>
                    <span className="text-gray-500 text-[15px] leading-5">·</span>
                    <span className="text-gray-500 text-[15px] leading-5">
                      {formatDate(tweet.createdAt)}
                    </span>
                  </div>

                  {/* Contenido del tweet (solo texto) */}
                  {tweet.content && tweet.content.trim() && (
                    <div className="mb-3">
                      <p className="text-[15px] leading-[21px] whitespace-pre-wrap break-words text-white">
                        {tweet.content.split(' ').map((word, idx) => {
                          // Resaltar hashtags
                          if (word.startsWith('#')) {
                            return (
                              <span key={idx} className="text-blue-500 hover:underline cursor-pointer">
                                {word}{' '}
                              </span>
                            )
                          }
                          // Resaltar mentions
                          if (word.startsWith('@')) {
                            return (
                              <span key={idx} className="text-blue-500 hover:underline cursor-pointer">
                                {word}{' '}
                              </span>
                            )
                          }
                          return <span key={idx}>{word} </span>
                        })}
                      </p>
                    </div>
                  )}

                  {/* Acciones del tweet */}
                  <div className="flex items-center justify-between max-w-[425px] -ml-2 mt-3">
                    <button 
                      onClick={() => setSelectedTweet(tweet)}
                      className="flex items-center gap-2 hover:text-blue-500 transition-colors group"
                    >
                      <div className="p-2 rounded-full group-hover:bg-blue-500/10 transition-colors">
                        <span className="text-[18.75px]">💬</span>
                      </div>
                      {tweet.comments > 0 && (
                        <span className="text-[13px] text-gray-500 group-hover:text-blue-500 min-w-[2ch]">
                          {formatNumber(tweet.comments || 0)}
                        </span>
                      )}
                    </button>
                    <button className="flex items-center gap-2 text-gray-500 hover:text-green-500 transition-colors group">
                      <div className="p-2 rounded-full group-hover:bg-green-500/10 transition-colors">
                        <span className="text-[18.75px]">🔄</span>
                      </div>
                      {tweet.retweets > 0 && (
                        <span className="text-[13px] min-w-[2ch]">
                          {formatNumber(tweet.retweets || 0)}
                        </span>
                      )}
                    </button>
                    <button className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors group">
                      <div className="p-2 rounded-full group-hover:bg-red-500/10 transition-colors">
                        <span className="text-[18.75px]">❤️</span>
                      </div>
                      {tweet.likes > 0 && (
                        <span className="text-[13px] min-w-[2ch]">
                          {formatNumber(tweet.likes || 0)}
                        </span>
                      )}
                    </button>
                    <button className="p-2 rounded-full text-gray-500 hover:text-blue-500 hover:bg-blue-500/10 transition-colors">
                      <span className="text-[18.75px]">📊</span>
                    </button>
                    <button className="p-2 rounded-full text-gray-500 hover:text-blue-500 hover:bg-blue-500/10 transition-colors">
                      <span className="text-[18.75px]">🔖</span>
                    </button>
                    <button className="p-2 rounded-full text-gray-500 hover:text-blue-500 hover:bg-blue-500/10 transition-colors">
                      <span className="text-[18.75px]">↗️</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Respuestas */}
            <div className="border-b border-gray-800">
              <div className="p-4 border-b border-gray-800">
                <h3 className="text-lg font-bold">Respuestas</h3>
              </div>
              
              {loadingComments ? (
                <div className="p-8 text-center text-gray-500">Cargando respuestas...</div>
              ) : comments.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  Sé el primero en responder
                </div>
              ) : (
                <div>
                  {comments.map(comment => (
                    <div 
                      key={comment.id} 
                      className="border-b border-gray-800 px-4 py-3 hover:bg-gray-900/50 transition-colors"
                    >
                      <div className="flex gap-3">
                        {/* Avatar */}
                        <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                          {comment.userAvatar ? (
                            <img 
                              src={comment.userAvatar} 
                              alt="avatar" 
                              className="w-10 h-10 rounded-full" 
                            />
                          ) : (
                            <span className="text-sm text-gray-300">
                              {comment.username?.charAt(0).toUpperCase() || 'U'}
                            </span>
                          )}
                        </div>

                        {/* Contenido */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-[15px]">
                              {comment.displayName || comment.username}
                            </span>
                            <span className="text-gray-500 text-[15px]">
                              @{comment.username}
                            </span>
                            <span className="text-gray-500 text-[15px]">
                              · {formatDate(comment.createdAt)}
                            </span>
                          </div>
                          
                          <p className="text-[15px] leading-[21px] whitespace-pre-wrap break-words text-white mb-2">
                            {comment.content}
                          </p>

                          {/* Imagen del comentario si existe */}
                          {comment.imageUrl && (
                            <div className="mb-2 rounded-2xl overflow-hidden border border-gray-800 inline-block max-w-full">
                              <img 
                                src={comment.imageUrl} 
                                alt="Comment" 
                                className="max-w-full max-h-[300px] h-auto object-contain"
                              />
                            </div>
                          )}

                          {/* Acciones del comentario */}
                          <div className="flex items-center gap-6 mt-2 text-gray-500">
                            <button className="hover:text-blue-500 transition-colors">
                              <span className="text-[13px]">💬</span>
                            </button>
                            <button className="hover:text-green-500 transition-colors">
                              <span className="text-[13px]">🔄</span>
                            </button>
                            <button className="hover:text-red-500 transition-colors">
                              <span className="text-[13px]">
                                {comment.likes > 0 ? formatNumber(comment.likes || 0) : '❤️'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Input para responder - Sticky bottom */}
          <div className="sticky bottom-0 bg-black border-t border-gray-800 p-4">
            <button
              onClick={() => setSelectedTweet(tweet)}
              className="w-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-full py-3 px-4 text-left transition-colors"
            >
              Twittea tu respuesta
            </button>
          </div>
        </div>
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

export default ImageLightbox

