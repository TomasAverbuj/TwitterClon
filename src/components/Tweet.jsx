import { useState, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { 
  HeartIcon, 
  ChatBubbleLeftIcon, 
  ArrowPathIcon, 
  ArrowUpTrayIcon, 
  BookmarkIcon,
  EllipsisHorizontalIcon,
  ChartBarIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'
import { ArrowPathIcon as ArrowPathIconSolid } from '@heroicons/react/24/solid'
import { BookmarkIcon as BookmarkIconSolid } from '@heroicons/react/24/solid'
import { useAuth } from '../contexts/AuthContext'
import { doc, updateDoc, increment, arrayUnion, arrayRemove, addDoc, collection, query, where, getDocs, deleteDoc, getDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useNavigate } from 'react-router-dom'
import ImageLightbox from './ImageLightbox'

function Tweet({ tweet, onCommentClick, disableImageLightbox = false }) {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [isLiked, setIsLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(tweet.likes || 0)
  const [isRetweeted, setIsRetweeted] = useState(false)
  const [retweetsCount, setRetweetsCount] = useState(tweet.retweets || 0)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const [isLiking, setIsLiking] = useState(false) // Prevenir doble click
  const [pollVotes, setPollVotes] = useState(tweet.poll?.votes || [])
  const [pollVoters, setPollVoters] = useState(tweet.poll?.voters || [])
  const [hasVoted, setHasVoted] = useState(false)
  const [userVoteIndex, setUserVoteIndex] = useState(null)
  const [showFullText, setShowFullText] = useState(false)
  const [showImageLightbox, setShowImageLightbox] = useState(false)
  const maxTextLength = 280

  // Verificar si el usuario ya retwitteó este tweet
  useEffect(() => {
    const checkRetweet = async () => {
      if (!currentUser || !tweet.id) return
      const retweetsQuery = query(
        collection(db, 'retweets'),
        where('tweetId', '==', tweet.id),
        where('userId', '==', currentUser.uid)
      )
      const snapshot = await getDocs(retweetsQuery)
      setIsRetweeted(!snapshot.empty)
    }
    checkRetweet()
  }, [currentUser?.uid, tweet.id])

  // Verificar si el tweet está guardado
  useEffect(() => {
    const checkBookmark = async () => {
      if (!currentUser || !tweet.id) return
      const bookmarksQuery = query(
        collection(db, 'bookmarks'),
        where('tweetId', '==', tweet.id),
        where('userId', '==', currentUser.uid)
      )
      const snapshot = await getDocs(bookmarksQuery)
      setIsBookmarked(!snapshot.empty)
    }
    checkBookmark()
  }, [currentUser?.uid, tweet.id])

  // Verificar si el usuario ya votó
  useEffect(() => {
    if (tweet.poll && currentUser) {
      const voted = tweet.poll.voters?.includes(currentUser.uid) || false
      setHasVoted(voted)
      setPollVotes(tweet.poll.votes || [])
      setPollVoters(tweet.poll.voters || [])
      
      // Si el poll tiene userVotes (mapa de userId -> optionIndex), encontrar la opción votada
      if (voted && tweet.poll.userVotes) {
        const voteIndex = tweet.poll.userVotes[currentUser.uid]
        if (voteIndex !== undefined) {
          setUserVoteIndex(voteIndex)
        }
      }
    }
  }, [tweet.poll, currentUser?.uid])

  // Cargar datos del usuario para verificar si está verificado
  useEffect(() => {
    const loadUserData = async () => {
      if (!tweet.userId) return
      try {
        const userDoc = await getDoc(doc(db, 'users', tweet.userId))
        if (userDoc.exists()) {
          setIsVerified(userDoc.data().isVerified || false)
        }
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error)
      }
    }
    loadUserData()
  }, [tweet.userId])

  // Actualizar estado cuando cambia el tweet o el usuario
  useEffect(() => {
    setIsLiked(tweet.likedBy?.includes(currentUser?.uid) || false)
    setLikesCount(tweet.likes || 0)
    setRetweetsCount(tweet.retweets || 0)
  }, [tweet.likedBy, tweet.likes, tweet.retweets, currentUser?.uid])
  
  // Formatear números (23 mil, 16 mil, etc.) - formato español
  const formatNumber = (num) => {
    if (!num || num === 0) return '0'
    if (num >= 1000000) {
      const millions = (num / 1000000).toFixed(1)
      // Si es un número entero, no mostrar decimal
      if (millions.endsWith('.0')) {
        return `${parseInt(millions)} M`
      }
      return `${millions} M`
    } else if (num >= 1000) {
      return `${Math.floor(num / 1000)} mil`
    }
    return num.toString()
  }

  // Formatear fecha
  const formatDate = (timestamp) => {
    if (!timestamp?.seconds) return 'hace un momento'
    const date = new Date(timestamp.seconds * 1000)
    const now = new Date()
    const diffInHours = (now - date) / (1000 * 60 * 60)
    
    if (diffInHours < 24) {
      return formatDistanceToNow(date, { addSuffix: true, locale: es })
    } else {
      return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
    }
  }

  const timeAgo = formatDate(tweet.createdAt)
  const displayText = showFullText || tweet.content.length <= maxTextLength 
    ? tweet.content 
    : tweet.content.substring(0, maxTextLength) + '...'

  const handleLike = async (e) => {
    e.stopPropagation()
    if (!currentUser || isLiking) return // Prevenir doble ejecución

    // Verificar estado actual basado en los datos del tweet (fuente de verdad)
    const currentlyLiked = tweet.likedBy?.includes(currentUser.uid) || false

    setIsLiking(true)
    const tweetRef = doc(db, 'tweets', tweet.id)
    
    try {
      if (currentlyLiked) {
        // Quitar like
        await updateDoc(tweetRef, {
          likes: increment(-1),
          likedBy: arrayRemove(currentUser.uid)
        })
        setIsLiked(false)
        setLikesCount(prev => Math.max(0, prev - 1))
      } else {
        // Dar like
        await updateDoc(tweetRef, {
          likes: increment(1),
          likedBy: arrayUnion(currentUser.uid)
        })
        setIsLiked(true)
        setLikesCount(prev => prev + 1)
        
        // Crear notificación si no es el propio tweet
        if (tweet.userId !== currentUser.uid) {
          await addDoc(collection(db, 'notifications'), {
            userId: tweet.userId,
            type: 'like',
            fromUserId: currentUser.uid,
            fromUsername: currentUser.email?.split('@')[0] || 'usuario',
            fromAvatar: currentUser.photoURL || null,
            tweetId: tweet.id,
            isRead: false,
            createdAt: new Date()
          })
        }
      }
    } catch (error) {
      console.error('Error al dar like:', error)
      // Revertir cambios en caso de error
      setIsLiked(currentlyLiked)
      setLikesCount(tweet.likes || 0)
    } finally {
      setIsLiking(false)
    }
  }

  const handleRetweet = async (e) => {
    e.stopPropagation()
    if (!currentUser) return

    try {
      if (isRetweeted) {
        // Quitar retweet
        const retweetsQuery = query(
          collection(db, 'retweets'),
          where('tweetId', '==', tweet.id),
          where('userId', '==', currentUser.uid)
        )
        const snapshot = await getDocs(retweetsQuery)
        if (!snapshot.empty) {
          const retweetDoc = snapshot.docs[0]
          await deleteDoc(doc(db, 'retweets', retweetDoc.id))
        }
        
        await updateDoc(doc(db, 'tweets', tweet.id), {
          retweets: increment(-1)
        })
        setIsRetweeted(false)
        setRetweetsCount(prev => prev - 1)
      } else {
        // Crear retweet
        await addDoc(collection(db, 'retweets'), {
          tweetId: tweet.id,
          userId: currentUser.uid,
          username: currentUser.email?.split('@')[0] || 'usuario',
          createdAt: new Date()
        })
        
        await updateDoc(doc(db, 'tweets', tweet.id), {
          retweets: increment(1)
        })
        setIsRetweeted(true)
        setRetweetsCount(prev => prev + 1)
        
        // Crear notificación si no es el propio tweet
        if (tweet.userId !== currentUser.uid) {
          await addDoc(collection(db, 'notifications'), {
            userId: tweet.userId,
            type: 'retweet',
            fromUserId: currentUser.uid,
            fromUsername: currentUser.email?.split('@')[0] || 'usuario',
            fromAvatar: currentUser.photoURL || null,
            tweetId: tweet.id,
            isRead: false,
            createdAt: new Date()
          })
        }
      }
    } catch (error) {
      console.error('Error al retweetear:', error)
    }
  }

  const handleComment = (e) => {
    e.stopPropagation()
    if (onCommentClick) {
      onCommentClick(tweet)
    }
  }

  const handleBookmark = async (e) => {
    e.stopPropagation()
    if (!currentUser) return

    try {
      if (isBookmarked) {
        // Quitar bookmark
        const bookmarksQuery = query(
          collection(db, 'bookmarks'),
          where('tweetId', '==', tweet.id),
          where('userId', '==', currentUser.uid)
        )
        const snapshot = await getDocs(bookmarksQuery)
        if (!snapshot.empty) {
          await deleteDoc(doc(db, 'bookmarks', snapshot.docs[0].id))
        }
        setIsBookmarked(false)
      } else {
        // Guardar bookmark
        await addDoc(collection(db, 'bookmarks'), {
          tweetId: tweet.id,
          userId: currentUser.uid,
          createdAt: new Date()
        })
        setIsBookmarked(true)
      }
    } catch (error) {
      console.error('Error al guardar/quitar bookmark:', error)
    }
  }

  const handleVote = async (e, optionIndex) => {
    e.stopPropagation()
    if (!currentUser || !tweet.poll) return

    // Verificar si ya votó
    if (hasVoted) {
      return
    }

    // Verificar si la encuesta expiró
    if (tweet.poll.expiresAt) {
      const expiresDate = tweet.poll.expiresAt?.seconds 
        ? new Date(tweet.poll.expiresAt.seconds * 1000)
        : new Date(tweet.poll.expiresAt)
      if (expiresDate <= new Date()) {
        alert('Esta encuesta ya ha finalizado')
        return
      }
    }

    try {
      const tweetRef = doc(db, 'tweets', tweet.id)
      const currentPoll = tweet.poll
      const currentVotes = [...(currentPoll.votes || [])]
      const currentVoters = [...(currentPoll.voters || [])]
      const currentUserVotes = { ...(currentPoll.userVotes || {}) }

      // Incrementar el voto en la opción seleccionada
      if (!currentVotes[optionIndex]) {
        currentVotes[optionIndex] = 0
      }
      currentVotes[optionIndex] += 1

      // Agregar el usuario a la lista de votantes
      if (!currentVoters.includes(currentUser.uid)) {
        currentVoters.push(currentUser.uid)
      }

      // Guardar qué opción votó el usuario
      currentUserVotes[currentUser.uid] = optionIndex

      // Actualizar el tweet con los nuevos votos
      await updateDoc(tweetRef, {
        'poll.votes': currentVotes,
        'poll.voters': currentVoters,
        'poll.userVotes': currentUserVotes
      })

      // Actualizar estado local
      setPollVotes(currentVotes)
      setPollVoters(currentVoters)
      setHasVoted(true)
      setUserVoteIndex(optionIndex)
    } catch (error) {
      console.error('Error al votar:', error)
      alert('Error al registrar tu voto. Intenta nuevamente.')
    }
  }

  const handleTweetClick = (e) => {
    // No navegar si se hace clic en un botón, enlace o imagen (para lightbox)
    if (
      e.target.closest('button') || 
      e.target.closest('a') || 
      e.target.closest('[role="button"]') ||
      e.target.closest('img') ||
      e.target.closest('video')
    ) {
      return
    }
    // Navegar a la vista detallada del tweet
    navigate(`/tweet/${tweet.id}`)
  }

  return (
    <article 
      className="border-b border-gray-800 px-3 sm:px-4 py-3 hover:bg-gray-900/50 transition-colors cursor-pointer group"
      onClick={handleTweetClick}
    >
      <div className="flex gap-2 sm:gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
          {tweet.userAvatar ? (
            <img 
              src={tweet.userAvatar} 
              alt="avatar" 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/profile/${tweet.userId}`)
              }}
            />
          ) : (
            <span className="text-base sm:text-lg text-gray-300">{tweet.username?.charAt(0).toUpperCase()}</span>
          )}
        </div>

        {/* Contenido */}
        <div className="flex-1 min-w-0">
          {/* Header con nombre, username, fecha y opciones */}
          <div className="flex items-center gap-2 mb-0.5">
            {/* En mobile solo mostrar username, en desktop mostrar nombre completo */}
            <button 
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/profile/${tweet.userId}`)
              }}
              className="hover:underline flex items-center gap-1 group"
            >
              <span className="font-bold text-[15px] leading-5 text-white group-hover:underline hidden sm:inline">
                {tweet.displayName || tweet.username}
              </span>
              <span className="font-bold text-[15px] leading-5 text-white group-hover:underline sm:hidden">
                {tweet.username}
              </span>
              {isVerified && (
                <CheckBadgeIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 flex-shrink-0" />
              )}
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/profile/${tweet.userId}`)
              }}
              className="text-gray-500 hover:underline text-[15px] leading-5 hidden sm:inline"
            >
              @{tweet.username}
            </button>
            <span className="text-gray-500 text-[15px] leading-5 hidden sm:inline">·</span>
            <span className="text-gray-500 text-[13px] sm:text-[15px] leading-5">{timeAgo}</span>
            <div className="flex-1"></div>
            <button 
              onClick={(e) => e.stopPropagation()}
              className="text-gray-500 hover:text-blue-500 hover:bg-blue-500/10 rounded-full p-1.5 transition-colors opacity-0 group-hover:opacity-100 hidden sm:block"
            >
              <EllipsisHorizontalIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Contenido del tweet */}
          <div className="mb-3">
            <p className="text-[15px] leading-[21px] whitespace-pre-wrap break-words text-white">
              {displayText.split(' ').map((word, idx) => {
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
            {tweet.content.length > maxTextLength && !showFullText && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowFullText(true)
                }}
                className="text-blue-500 hover:underline text-[15px] mt-1"
              >
                Mostrar más
              </button>
            )}
          </div>

          {/* Imagen del tweet */}
          {tweet.imageUrl && (
            <div className="mb-3 rounded-2xl overflow-hidden border border-gray-800 inline-block max-w-full">
              <img 
                src={tweet.imageUrl} 
                alt="Tweet" 
                className={`max-w-full max-h-[510px] h-auto object-contain block ${
                  !disableImageLightbox ? 'cursor-pointer' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation()
                  if (!disableImageLightbox) {
                    setShowImageLightbox(true)
                  }
                }}
              />
            </div>
          )}

          {/* Video del tweet */}
          {tweet.videoUrl && (
            <div className="mb-3 rounded-2xl overflow-hidden border border-gray-800">
              <video
                src={tweet.videoUrl}
                controls
                className="w-full max-h-[510px] object-contain"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}

          {/* GIF del tweet */}
          {tweet.gifUrl && (
            <div className="mb-3 rounded-2xl overflow-hidden border border-gray-800 inline-block max-w-full">
              <img 
                src={tweet.gifUrl} 
                alt="GIF" 
                className={`max-w-full max-h-[510px] h-auto object-contain block ${
                  !disableImageLightbox ? 'cursor-pointer' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation()
                  if (!disableImageLightbox) {
                    setShowImageLightbox(true)
                  }
                }}
              />
            </div>
          )}

          {/* Encuesta del tweet */}
          {tweet.poll && (
            <div className="mb-3 rounded-2xl border border-gray-800 p-4 bg-gray-900/30">
              <p className="font-semibold mb-3">{tweet.poll.question}</p>
              <div className="space-y-2">
                {tweet.poll.options?.map((option, index) => {
                  // Usar estado local actualizado si está disponible
                  const votes = pollVotes[index] || tweet.poll.votes?.[index] || 0
                  const totalVotes = pollVotes.reduce((a, b) => (a || 0) + (b || 0), 0) || 
                                    tweet.poll.votes?.reduce((a, b) => a + b, 0) || 0
                  const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0
                  const userVoted = hasVoted || pollVoters.includes(currentUser?.uid) || 
                                   tweet.poll.voters?.includes(currentUser?.uid)
                  
                  // Verificar si la encuesta expiró
                  const isExpired = tweet.poll.expiresAt ? (() => {
                    const expiresDate = tweet.poll.expiresAt?.seconds 
                      ? new Date(tweet.poll.expiresAt.seconds * 1000)
                      : new Date(tweet.poll.expiresAt)
                    return expiresDate <= new Date()
                  })() : false
                  
                  const canVote = !userVoted && !isExpired && currentUser
                  const isUserVote = userVoted && (userVoteIndex === index || tweet.poll.userVotes?.[currentUser?.uid] === index)
                  
                  return (
                    <div 
                      key={index} 
                      className={`relative rounded-lg overflow-hidden border transition-colors ${
                        canVote 
                          ? 'border-gray-700 hover:border-blue-500 cursor-pointer' 
                          : isUserVote
                          ? 'border-blue-500'
                          : 'border-gray-700 cursor-default'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (canVote) {
                          handleVote(e, index)
                        }
                      }}
                    >
                      <div className="p-3 relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1">
                          {isUserVote && (
                            <span className="text-blue-500 text-xs">✓</span>
                          )}
                          <span className={`text-sm ${isUserVote ? 'font-semibold' : ''}`}>{option}</span>
                          {userVoted && (
                            <span className="text-xs text-gray-500">
                              {votes} voto{votes !== 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                        {userVoted && (
                          <span className={`text-xs font-semibold min-w-[3ch] text-right ${isUserVote ? 'text-blue-500' : 'text-gray-500'}`}>
                            {percentage.toFixed(0)}%
                          </span>
                        )}
                      </div>
                      {userVoted && (
                        <div 
                          className="absolute inset-0 bg-blue-500/20 transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
              <div className="flex items-center justify-between mt-3">
                {tweet.poll.expiresAt && (
                  <p className="text-xs text-gray-500">
                    {(() => {
                      const expiresDate = tweet.poll.expiresAt?.seconds 
                        ? new Date(tweet.poll.expiresAt.seconds * 1000)
                        : new Date(tweet.poll.expiresAt)
                      const now = new Date()
                      if (expiresDate > now) {
                        const daysLeft = Math.ceil((expiresDate - now) / (1000 * 60 * 60 * 24))
                        return `Termina en ${daysLeft} día${daysLeft > 1 ? 's' : ''}`
                      }
                      return 'Encuesta finalizada'
                    })()}
                  </p>
                )}
                {pollVotes.reduce((a, b) => (a || 0) + (b || 0), 0) > 0 && (
                  <p className="text-xs text-gray-500">
                    {pollVotes.reduce((a, b) => (a || 0) + (b || 0), 0)} voto{pollVotes.reduce((a, b) => (a || 0) + (b || 0), 0) !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Acciones */}
          <div className="flex items-center justify-between max-w-[425px] -ml-2 mt-3">
            <button 
              onClick={handleComment}
              className="flex items-center gap-2 hover:text-blue-500 transition-colors group relative"
            >
              <div className="p-2 rounded-full group-hover:bg-blue-500/10 transition-colors">
                <ChatBubbleLeftIcon className="w-[18.75px] h-[18.75px]" />
              </div>
              {tweet.comments > 0 && (
                <span className="text-[13px] text-gray-500 group-hover:text-blue-500 min-w-[2ch]">
                  {formatNumber(tweet.comments || 0)}
                </span>
              )}
            </button>
            <button 
              onClick={handleRetweet}
              className={`flex items-center gap-2 transition-colors group relative ${
                isRetweeted ? 'text-green-500' : 'text-gray-500 hover:text-green-500'
              }`}
            >
              <div className={`p-2 rounded-full transition-colors ${
                isRetweeted ? 'bg-green-500/10' : 'group-hover:bg-green-500/10'
              }`}>
              {isRetweeted ? (
                  <ArrowPathIconSolid className="w-[18.75px] h-[18.75px]" />
              ) : (
                  <ArrowPathIcon className="w-[18.75px] h-[18.75px]" />
                )}
              </div>
              {retweetsCount > 0 && (
                <span className={`text-[13px] min-w-[2ch] ${
                  isRetweeted ? 'text-green-500' : 'text-gray-500 group-hover:text-green-500'
                }`}>
                  {formatNumber(retweetsCount)}
                </span>
              )}
            </button>
            <button 
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center gap-2 transition-colors group relative ${
                isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
              } ${isLiking ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className={`p-2 rounded-full transition-colors ${
                isLiked ? 'bg-red-500/10' : 'group-hover:bg-red-500/10'
              }`}>
              {isLiked ? (
                  <HeartIconSolid className="w-[18.75px] h-[18.75px]" />
              ) : (
                  <HeartIcon className="w-[18.75px] h-[18.75px]" />
                )}
              </div>
              {likesCount > 0 && (
                <span className={`text-[13px] min-w-[2ch] ${
                  isLiked ? 'text-red-500' : 'text-gray-500 group-hover:text-red-500'
                }`}>
                  {formatNumber(likesCount)}
                </span>
              )}
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation()
                // Aquí puedes agregar funcionalidad de vistas
              }}
              className="flex items-center gap-2 text-gray-500 hover:text-blue-500 transition-colors group relative"
            >
              <div className="p-2 rounded-full group-hover:bg-blue-500/10 transition-colors">
                <ChartBarIcon className="w-[18.75px] h-[18.75px]" />
              </div>
              {(tweet.views || 0) > 0 && (
                <span className="text-[13px] group-hover:text-blue-500 min-w-[2ch]">
                  {formatNumber(tweet.views || 0)}
                </span>
              )}
            </button>
            <div className="flex items-center gap-0">
              <button 
                onClick={handleBookmark}
                className={`p-2 rounded-full transition-colors ${
                  isBookmarked 
                    ? 'text-yellow-500 bg-yellow-500/10' 
                    : 'text-gray-500 hover:text-yellow-500 hover:bg-yellow-500/10'
                }`}
                title={isBookmarked ? 'Quitar de guardados' : 'Guardar tweet'}
              >
                {isBookmarked ? (
                  <BookmarkIconSolid className="w-[18.75px] h-[18.75px]" />
                ) : (
                  <BookmarkIcon className="w-[18.75px] h-[18.75px]" />
                )}
              </button>
              <button 
                onClick={(e) => e.stopPropagation()}
                className="p-2 rounded-full text-gray-500 hover:text-blue-500 hover:bg-blue-500/10 transition-colors"
                title="Compartir"
              >
                <ArrowUpTrayIcon className="w-[18.75px] h-[18.75px]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox de imagen */}
      {showImageLightbox && (tweet.imageUrl || tweet.gifUrl) && (
        <ImageLightbox 
          tweet={tweet} 
          onClose={() => setShowImageLightbox(false)}
        />
      )}
    </article>
  )
}

export default Tweet

