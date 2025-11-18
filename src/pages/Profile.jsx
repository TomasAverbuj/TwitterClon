import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { collection, query, where, onSnapshot, doc, getDoc, updateDoc, increment, arrayUnion, arrayRemove, addDoc, getDocs, deleteDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'
import Tweet from '../components/Tweet'
import CommentModal from '../components/CommentModal'
import EditProfileModal from '../components/EditProfileModal'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

function Profile() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const [tweets, setTweets] = useState([])
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)
  const [selectedTweet, setSelectedTweet] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const isOwnProfile = currentUser?.uid === userId

  useEffect(() => {
    if (!userId) return

    // Resetear estado cuando cambia el userId
    setUserData(null)
    setLoading(true)

    // Cargar tweets del usuario PRIMERO para obtener datos del perfil
    const q = query(
      collection(db, 'tweets'),
      where('userId', '==', userId)
    )

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const tweetsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setTweets(tweetsData.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds))
      
      // Cargar datos del usuario desde Firestore
      try {
        const userDoc = await getDoc(doc(db, 'users', userId))
        if (userDoc.exists()) {
          setUserData(userDoc.data())
        } else {
          // Si no existe documento en users, usar datos del primer tweet
          if (tweetsData.length > 0) {
            const firstTweet = tweetsData[0]
            setUserData({
              displayName: firstTweet.displayName || firstTweet.username || 'Usuario',
              username: firstTweet.username || 'usuario',
              avatar: firstTweet.userAvatar || null,
              bio: null,
              banner: null,
              location: null,
              website: null,
              birthDate: null,
              createdAt: firstTweet.createdAt || null,
              followersCount: 0,
              followingCount: 0,
              tweetsCount: tweetsData.length
            })
          } else if (isOwnProfile) {
            // Si es el propio perfil y no tiene tweets ni documento, usar datos de auth
            setUserData({
              displayName: currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Usuario',
              username: currentUser?.email?.split('@')[0] || 'usuario',
              avatar: currentUser?.photoURL || null,
              followersCount: 0,
              followingCount: 0,
              tweetsCount: 0
            })
          }
        }
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error)
        // Si hay error pero hay tweets, usar datos del tweet
        if (tweetsData.length > 0) {
          const firstTweet = tweetsData[0]
          setUserData({
            displayName: firstTweet.displayName || firstTweet.username || 'Usuario',
            username: firstTweet.username || 'usuario',
            avatar: firstTweet.userAvatar || null,
            followersCount: 0,
            followingCount: 0,
            tweetsCount: tweetsData.length
          })
        }
      }
      
      setLoading(false)
    }, (error) => {
      console.error('Error al cargar tweets:', error)
      setLoading(false)
    })

    // Verificar si el usuario actual sigue a este usuario (en tiempo real)
    let followUnsubscribe = null
    if (currentUser && userId && !isOwnProfile) {
      const followsQuery = query(
        collection(db, 'follows'),
        where('followerId', '==', currentUser.uid),
        where('followingId', '==', userId)
      )
      followUnsubscribe = onSnapshot(followsQuery, (snapshot) => {
        setIsFollowing(!snapshot.empty)
      }, (error) => {
        console.error('Error al verificar seguimiento:', error)
      })
    }

    return () => {
      unsubscribe()
      if (followUnsubscribe) {
        followUnsubscribe()
      }
    }
  }, [userId, currentUser?.uid, isOwnProfile, currentUser])

  const handleFollow = async () => {
    if (!currentUser || !userId || isOwnProfile) return

    try {
      if (isFollowing) {
        // Dejar de seguir
        const followsQuery = query(
          collection(db, 'follows'),
          where('followerId', '==', currentUser.uid),
          where('followingId', '==', userId)
        )
        const snapshot = await getDocs(followsQuery)
        if (!snapshot.empty) {
          const followDoc = snapshot.docs[0]
          await deleteDoc(doc(db, 'follows', followDoc.id))
        }
        
        // Actualizar contadores del usuario actual (quien deja de seguir)
        const currentUserRef = doc(db, 'users', currentUser.uid)
        const currentUserDoc = await getDoc(currentUserRef)
        if (currentUserDoc.exists()) {
          await updateDoc(currentUserRef, {
            followingCount: increment(-1),
            following: arrayRemove(userId)
          })
        } else {
          // Crear documento si no existe
          await setDoc(currentUserRef, {
            email: currentUser.email,
            username: currentUser.email?.split('@')[0] || 'usuario',
            displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Usuario',
            bio: null,
            avatar: currentUser.photoURL || null,
            banner: null,
            followersCount: 0,
            followingCount: 0,
            tweetsCount: 0,
            followers: [],
            following: [],
            createdAt: new Date(),
            updatedAt: new Date(),
            isVerified: false,
            location: null,
            website: null,
            birthDate: null
          }, { merge: true })
        }
        
        // Actualizar contadores del usuario seguido (quien pierde un seguidor)
        const targetUserRef = doc(db, 'users', userId)
        const targetUserDoc = await getDoc(targetUserRef)
        if (targetUserDoc.exists()) {
          await updateDoc(targetUserRef, {
            followersCount: increment(-1),
            followers: arrayRemove(currentUser.uid)
          })
        } else {
          // Si no existe, crear documento básico
          await setDoc(targetUserRef, {
            followersCount: 0,
            followingCount: 0,
            tweetsCount: 0,
            followers: [],
            following: [],
            createdAt: new Date(),
            updatedAt: new Date()
          }, { merge: true })
        }
        
        // Actualizar estado local
        setUserData(prev => prev ? {
          ...prev,
          followersCount: Math.max(0, (prev.followersCount || 0) - 1)
        } : null)
      } else {
        // Seguir
        await addDoc(collection(db, 'follows'), {
          followerId: currentUser.uid,
          followingId: userId,
          createdAt: new Date()
        })
        
        // Actualizar contadores del usuario actual (quien sigue)
        const currentUserRef = doc(db, 'users', currentUser.uid)
        const currentUserDoc = await getDoc(currentUserRef)
        if (currentUserDoc.exists()) {
          await updateDoc(currentUserRef, {
            followingCount: increment(1),
            following: arrayUnion(userId)
          })
        } else {
          // Crear documento si no existe
          await setDoc(currentUserRef, {
            email: currentUser.email,
            username: currentUser.email?.split('@')[0] || 'usuario',
            displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Usuario',
            bio: null,
            avatar: currentUser.photoURL || null,
            banner: null,
            followersCount: 0,
            followingCount: 1,
            tweetsCount: 0,
            followers: [],
            following: [userId],
            createdAt: new Date(),
            updatedAt: new Date(),
            isVerified: false,
            location: null,
            website: null,
            birthDate: null
          }, { merge: true })
        }
        
        // Actualizar contadores del usuario seguido (quien gana un seguidor)
        const targetUserRef = doc(db, 'users', userId)
        const targetUserDoc = await getDoc(targetUserRef)
        if (targetUserDoc.exists()) {
          await updateDoc(targetUserRef, {
            followersCount: increment(1),
            followers: arrayUnion(currentUser.uid)
          })
        } else {
          // Si no existe, crear documento básico
          await setDoc(targetUserRef, {
            followersCount: 1,
            followingCount: 0,
            tweetsCount: tweets.length || 0,
            followers: [currentUser.uid],
            following: [],
            createdAt: new Date(),
            updatedAt: new Date()
          }, { merge: true })
        }
        
        // Actualizar estado local
        setUserData(prev => prev ? {
          ...prev,
          followersCount: (prev.followersCount || 0) + 1
        } : null)
        
        // Crear notificación
        await addDoc(collection(db, 'notifications'), {
          userId: userId,
          type: 'follow',
          fromUserId: currentUser.uid,
          fromUsername: currentUser.displayName || currentUser.email?.split('@')[0] || 'usuario',
          fromAvatar: currentUser.photoURL || null,
          tweetId: null,
          isRead: false,
          createdAt: new Date()
        })
      }
    } catch (error) {
      console.error('Error al seguir:', error)
      alert('Error al seguir/dejar de seguir. Intenta nuevamente.')
    }
  }

  // Determinar qué datos mostrar según si es propio perfil o de otro usuario
  const displayUser = isOwnProfile 
    ? {
        displayName: userData?.displayName || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Usuario',
        username: userData?.username || currentUser?.email?.split('@')[0] || 'usuario',
        avatar: userData?.avatar || currentUser?.photoURL,
        bio: userData?.bio,
        banner: userData?.banner,
        location: userData?.location,
        website: userData?.website,
        birthDate: userData?.birthDate,
        createdAt: userData?.createdAt,
        followingCount: userData?.followingCount || 0,
        followersCount: userData?.followersCount || 0,
        tweetsCount: userData?.tweetsCount || 0
      }
    : userData || {
        displayName: 'Usuario',
        username: 'usuario',
        avatar: null,
        bio: null,
        banner: null,
        location: null,
        website: null,
        birthDate: null,
        createdAt: null,
        followingCount: 0,
        followersCount: 0,
        tweetsCount: 0
      }

  return (
    <div>
      {/* Header con botón de regreso */}
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10 flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="hover:bg-gray-900 rounded-full p-2 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-bold">{displayUser.displayName}</h2>
          <p className="text-sm text-gray-500">{tweets.length} Tweets</p>
        </div>
      </div>

      {/* Banner y Avatar */}
      <div className="border-b border-gray-800">
        <div className="relative h-48 bg-gradient-to-r from-blue-500 to-purple-600">
          {displayUser.banner && (
            <img src={displayUser.banner} alt="Banner" className="w-full h-full object-cover" />
          )}
        </div>
        <div className="p-4 pb-0">
          <div className="relative">
            <div className="w-32 h-32 rounded-full border-4 border-black -mt-16 bg-gray-800 flex items-center justify-center overflow-hidden">
              {displayUser.avatar ? (
                <img 
                  src={displayUser.avatar} 
                  alt="avatar" 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <span className="text-5xl text-gray-400">
                  {displayUser.displayName?.charAt(0).toUpperCase() || 'U'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Información del usuario */}
        <div className="p-4 pt-2">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h2 className="text-2xl font-bold">{displayUser.displayName}</h2>
              <p className="text-gray-500">@{displayUser.username}</p>
            </div>
            {isOwnProfile ? (
              <button
                onClick={() => setShowEditModal(true)}
                className="px-4 py-2 border border-gray-800 rounded-full font-bold hover:bg-gray-900 transition-colors"
              >
                Editar perfil
              </button>
            ) : currentUser && (
              <div className="flex gap-2">
                <button
                  onClick={handleFollow}
                  className={`px-6 py-2 rounded-full font-bold transition-colors ${
                    isFollowing
                      ? 'bg-white text-black hover:bg-gray-200'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {isFollowing ? 'Siguiendo' : 'Seguir'}
                </button>
                <button
                  onClick={() => navigate(`/messages?user=${userId}`)}
                  className="px-6 py-2 border border-gray-800 rounded-full font-bold hover:bg-gray-900 transition-colors"
                >
                  Mensaje
                </button>
              </div>
            )}
          </div>

          {/* Bio y detalles */}
          {displayUser.bio && (
            <p className="mb-3">{displayUser.bio}</p>
          )}
          
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
            {displayUser.location && (
              <span>{displayUser.location}</span>
            )}
            {displayUser.website && (
              <a 
                href={displayUser.website.startsWith('http') ? displayUser.website : `https://${displayUser.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline"
              >
                {displayUser.website}
              </a>
            )}
            {displayUser.birthDate && (
              <span>
                Nacimiento: {new Date(displayUser.birthDate.seconds * 1000).toLocaleDateString('es-ES', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </span>
            )}
            <span>
              Se unió en {displayUser.createdAt ? new Date(displayUser.createdAt.seconds * 1000).toLocaleDateString('es-ES', { 
                month: 'long', 
                year: 'numeric' 
              }) : '2025'}
            </span>
          </div>

          {/* Estadísticas */}
          <div className="flex gap-6 text-sm">
            <button className="hover:underline">
              <span className="font-bold text-white">{displayUser.followingCount}</span>
              <span className="text-gray-500 ml-1">Siguiendo</span>
            </button>
            <button className="hover:underline">
              <span className="font-bold text-white">{displayUser.followersCount}</span>
              <span className="text-gray-500 ml-1">Seguidores</span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-800">
        <div className="flex">
          <button className="flex-1 py-4 font-semibold border-b-2 border-blue-500">
            Tweets
          </button>
          <button className="flex-1 py-4 text-gray-500 hover:text-white">
            Respuestas
          </button>
          <button className="flex-1 py-4 text-gray-500 hover:text-white">
            Media
          </button>
          <button className="flex-1 py-4 text-gray-500 hover:text-white">
            Me gusta
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500">Cargando tweets...</div>
      ) : tweets.length === 0 ? (
        <div className="p-8 text-center text-gray-500">No hay tweets aún</div>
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
      
      {showEditModal && (
        <EditProfileModal 
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </div>
  )
}

export default Profile


