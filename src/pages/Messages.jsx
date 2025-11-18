import { useState, useEffect } from 'react'
import { collection, query, where, onSnapshot, addDoc, doc, getDoc, updateDoc, getDocs, limit } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'
import { formatDistanceToNow } from 'date-fns'
import { ArrowLeftIcon, PaperAirplaneIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useNavigate, useSearchParams } from 'react-router-dom'

function Messages() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [conversations, setConversations] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [messageText, setMessageText] = useState('')
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState({})
  const [showSearch, setShowSearch] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)

  useEffect(() => {
    if (!currentUser) return

    // Cargar conversaciones donde el usuario es participante
    const conversationsQuery = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', currentUser.uid)
    )

    const unsubscribe = onSnapshot(conversationsQuery, async (snapshot) => {
      const convos = []
      const usersToLoad = {}
      
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data()
        const otherUserId = data.participants.find(id => id !== currentUser.uid)
        
        if (otherUserId && !usersToLoad[otherUserId]) {
          usersToLoad[otherUserId] = true
        }

        if (otherUserId) {
          convos.push({
            id: docSnap.id,
            ...data,
            otherUserId
          })
        }
      }

      // Cargar datos de usuarios
      for (const userId of Object.keys(usersToLoad)) {
        if (!users[userId]) {
          try {
            const userDoc = await getDoc(doc(db, 'users', userId))
            if (userDoc.exists()) {
              setUsers(prev => ({ ...prev, [userId]: userDoc.data() }))
            }
          } catch (error) {
            console.error('Error al cargar usuario:', error)
          }
        }
      }

      setConversations(convos)
      setLoading(false)
    }, (error) => {
      console.error('Error al cargar conversaciones:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [currentUser])

  // Crear o obtener conversación con un usuario específico
  const createOrGetConversation = async (otherUserId, userDataFromSearch = null) => {
    if (!currentUser || !otherUserId) return

    try {
      // Si tenemos datos del usuario de la búsqueda, guardarlos primero
      if (userDataFromSearch && !users[otherUserId]) {
        setUsers(prev => ({ ...prev, [otherUserId]: userDataFromSearch }))
      }

      // Cargar datos del usuario si no están cargados
      if (!users[otherUserId]) {
        try {
          const userDoc = await getDoc(doc(db, 'users', otherUserId))
          if (userDoc.exists()) {
            setUsers(prev => ({ ...prev, [otherUserId]: userDoc.data() }))
          } else {
            // Si no existe en users, buscar en tweets
            const tweetsQuery = query(
              collection(db, 'tweets'),
              where('userId', '==', otherUserId),
              limit(1)
            )
            const tweetsSnapshot = await getDocs(tweetsQuery)
            if (!tweetsSnapshot.empty) {
              const tweetData = tweetsSnapshot.docs[0].data()
              const userFromTweet = {
                displayName: tweetData.displayName || tweetData.username || 'Usuario',
                username: tweetData.username || 'usuario',
                avatar: tweetData.userAvatar || null,
                email: null,
                bio: null
              }
              setUsers(prev => ({ ...prev, [otherUserId]: userFromTweet }))
            }
          }
        } catch (error) {
          console.error('Error al cargar usuario:', error)
        }
      }

      // Buscar conversación existente
      const conversationsQuery = query(
        collection(db, 'conversations'),
        where('participants', 'array-contains', currentUser.uid)
      )
      
      const snapshot = await getDocs(conversationsQuery)
      const existing = snapshot.docs.find(doc => {
        const data = doc.data()
        return data.participants.includes(otherUserId) && data.participants.includes(currentUser.uid)
      })

      if (existing) {
        setSelectedConversation({ id: existing.id, otherUserId })
      } else {
        // Crear nueva conversación
        const newConvo = await addDoc(collection(db, 'conversations'), {
          participants: [currentUser.uid, otherUserId],
          createdAt: new Date(),
          lastMessage: null,
          lastMessageAt: null
        })
        setSelectedConversation({ id: newConvo.id, otherUserId })
      }
    } catch (error) {
      console.error('Error al crear/obtener conversación:', error)
    }
  }

  // Verificar si hay un usuario en la URL para iniciar chat
  useEffect(() => {
    const userIdParam = searchParams.get('user')
    if (userIdParam && currentUser && userIdParam !== currentUser.uid) {
      createOrGetConversation(userIdParam)
    }
  }, [searchParams, currentUser])

  useEffect(() => {
    if (!selectedConversation || !currentUser) return

    const messagesQuery = query(
      collection(db, 'conversations', selectedConversation.id, 'messages')
    )

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      // Ordenar por fecha
      const sorted = msgs.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0
        const bTime = b.createdAt?.seconds || 0
        return aTime - bTime
      })
      setMessages(sorted)
    }, (error) => {
      console.error('Error al cargar mensajes:', error)
    })

    return () => unsubscribe()
  }, [selectedConversation, currentUser])


  const sendMessage = async (e) => {
    e.preventDefault()
    if (!messageText.trim() || !selectedConversation || !currentUser) return

    try {
      await addDoc(
        collection(db, 'conversations', selectedConversation.id, 'messages'),
        {
          text: messageText.trim(),
          senderId: currentUser.uid,
          senderName: currentUser.displayName || currentUser.email?.split('@')[0],
          senderAvatar: currentUser.photoURL || null,
          createdAt: new Date(),
          read: false
        }
      )

      // Actualizar última mensaje en conversación
      await updateDoc(doc(db, 'conversations', selectedConversation.id), {
        lastMessage: messageText.trim(),
        lastMessageAt: new Date()
      })

      setMessageText('')
    } catch (error) {
      console.error('Error al enviar mensaje:', error)
    }
  }

  // Buscar usuarios
  const searchUsers = async (term) => {
    if (!term.trim()) {
      setSearchResults([])
      return
    }

    setSearchLoading(true)
    try {
      const search = term.toLowerCase()
      const foundUsers = new Map() // Usar Map para evitar duplicados por userId

      // 1. Buscar en colección users
      try {
        const usersQuery = query(collection(db, 'users'), limit(100))
        const usersSnapshot = await getDocs(usersQuery)
        
        usersSnapshot.docs.forEach(doc => {
          const userData = doc.data()
          if (doc.id !== currentUser?.uid) {
            const matches = 
              userData.displayName?.toLowerCase().includes(search) ||
              userData.username?.toLowerCase().includes(search) ||
              userData.email?.toLowerCase().includes(search)
            
            if (matches) {
              foundUsers.set(doc.id, {
                id: doc.id,
                displayName: userData.displayName,
                username: userData.username,
                email: userData.email,
                avatar: userData.avatar,
                bio: userData.bio
              })
            }
          }
        })
      } catch (error) {
        console.error('Error al buscar en users:', error)
      }

      // 2. Buscar en tweets para encontrar usuarios que no tienen documento en users
      try {
        const tweetsQuery = query(collection(db, 'tweets'), limit(200))
        const tweetsSnapshot = await getDocs(tweetsQuery)
        
        tweetsSnapshot.docs.forEach(doc => {
          const tweetData = doc.data()
          const userId = tweetData.userId
          
          // Solo agregar si no está ya en foundUsers y no es el usuario actual
          if (userId && userId !== currentUser?.uid && !foundUsers.has(userId)) {
            const matches = 
              tweetData.displayName?.toLowerCase().includes(search) ||
              tweetData.username?.toLowerCase().includes(search)
            
            if (matches) {
              foundUsers.set(userId, {
                id: userId,
                displayName: tweetData.displayName || tweetData.username || 'Usuario',
                username: tweetData.username || 'usuario',
                email: null,
                avatar: tweetData.userAvatar || null,
                bio: null
              })
            }
          }
        })
      } catch (error) {
        console.error('Error al buscar en tweets:', error)
      }

      // Convertir Map a Array
      const results = Array.from(foundUsers.values())
      setSearchResults(results)
    } catch (error) {
      console.error('Error al buscar usuarios:', error)
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  useEffect(() => {
    if (searchTerm) {
      const timeoutId = setTimeout(() => {
        searchUsers(searchTerm)
      }, 300) // Debounce de 300ms

      return () => clearTimeout(timeoutId)
    } else {
      setSearchResults([])
    }
  }, [searchTerm, currentUser?.uid])

  // Obtener datos del usuario de la conversación seleccionada
  const otherUser = selectedConversation ? (users[selectedConversation.otherUserId] || null) : null
  
  // Si no tenemos datos del usuario, intentar cargarlos
  useEffect(() => {
    if (selectedConversation && !otherUser && currentUser) {
      const loadUserData = async () => {
        try {
          const userDoc = await getDoc(doc(db, 'users', selectedConversation.otherUserId))
          if (userDoc.exists()) {
            setUsers(prev => ({ ...prev, [selectedConversation.otherUserId]: userDoc.data() }))
          } else {
            // Buscar en tweets
            const tweetsQuery = query(
              collection(db, 'tweets'),
              where('userId', '==', selectedConversation.otherUserId),
              limit(1)
            )
            const tweetsSnapshot = await getDocs(tweetsQuery)
            if (!tweetsSnapshot.empty) {
              const tweetData = tweetsSnapshot.docs[0].data()
              const userFromTweet = {
                displayName: tweetData.displayName || tweetData.username || 'Usuario',
                username: tweetData.username || 'usuario',
                avatar: tweetData.userAvatar || null,
                email: null,
                bio: null
              }
              setUsers(prev => ({ ...prev, [selectedConversation.otherUserId]: userFromTweet }))
            }
          }
        } catch (error) {
          console.error('Error al cargar datos del usuario:', error)
        }
      }
      loadUserData()
    }
  }, [selectedConversation, otherUser, currentUser])

  return (
    <div className="flex h-screen">
      {/* Lista de conversaciones */}
      <div className="w-80 border-r border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold">Mensajes</h2>
            <button
              onClick={() => {
                setShowSearch(!showSearch)
                if (!showSearch) {
                  setSearchTerm('')
                  setSearchResults([])
                }
              }}
              className="hover:bg-gray-900 rounded-full p-2 transition-colors"
            >
              {showSearch ? (
                <XMarkIcon className="w-5 h-5" />
              ) : (
                <MagnifyingGlassIcon className="w-5 h-5" />
              )}
            </button>
          </div>
          
          {/* Barra de búsqueda */}
          {showSearch && (
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar usuarios..."
                className="w-full bg-gray-900 border border-gray-800 rounded-full pl-10 pr-4 py-2 text-white text-sm outline-none focus:border-blue-500"
                autoFocus
              />
            </div>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {showSearch ? (
            // Mostrar resultados de búsqueda
            <div>
              {searchLoading ? (
                <div className="p-4 text-center text-gray-500">Buscando...</div>
              ) : searchResults.length === 0 && searchTerm ? (
                <div className="p-4 text-center text-gray-500">No se encontraron usuarios</div>
              ) : searchResults.length === 0 && !searchTerm ? (
                <div className="p-4 text-center text-gray-500">Escribe para buscar usuarios</div>
              ) : (
                searchResults.map(user => (
                  <button
                    key={user.id}
                    onClick={() => {
                      // Guardar datos del usuario antes de crear conversación
                      const userData = {
                        displayName: user.displayName,
                        username: user.username,
                        avatar: user.avatar,
                        email: user.email,
                        bio: user.bio
                      }
                      createOrGetConversation(user.id, userData)
                      setShowSearch(false)
                      setSearchTerm('')
                      setSearchResults([])
                    }}
                    className="w-full p-4 border-b border-gray-800 hover:bg-gray-900 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {user.avatar ? (
                          <img src={user.avatar} alt="avatar" className="w-12 h-12 rounded-full" />
                        ) : (
                          <span className="text-lg">
                            {user.displayName?.charAt(0) || user.username?.charAt(0) || 'U'}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{user.displayName || 'Usuario'}</p>
                        <p className="text-sm text-gray-500 truncate">@{user.username || user.email?.split('@')[0]}</p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : (
            // Mostrar conversaciones
            <>
              {loading ? (
                <div className="p-4 text-center text-gray-500">Cargando...</div>
              ) : conversations.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <p className="mb-2">No hay conversaciones</p>
                  <p className="text-sm">Busca usuarios para comenzar</p>
                </div>
              ) : (
                conversations.map(convo => {
                  const otherUserData = users[convo.otherUserId]
                  return (
                    <button
                      key={convo.id}
                      onClick={() => setSelectedConversation({ id: convo.id, otherUserId: convo.otherUserId })}
                      className={`w-full p-4 border-b border-gray-800 hover:bg-gray-900 transition-colors text-left ${
                        selectedConversation?.id === convo.id ? 'bg-gray-900' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {otherUserData?.avatar ? (
                            <img src={otherUserData.avatar} alt="avatar" className="w-12 h-12 rounded-full" />
                          ) : (
                            <span>{otherUserData?.displayName?.charAt(0) || 'U'}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">
                            {otherUserData?.displayName || otherUserData?.username || 'Usuario'}
                          </p>
                          {convo.lastMessage && (
                            <p className="text-sm text-gray-500 truncate">{convo.lastMessage}</p>
                          )}
                        </div>
                      </div>
                    </button>
                  )
                })
              )}
            </>
          )}
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* Header del chat */}
            <div className="p-4 border-b border-gray-800 flex items-center gap-4">
              <button
                onClick={() => setSelectedConversation(null)}
                className="lg:hidden hover:bg-gray-900 rounded-full p-2"
              >
                <ArrowLeftIcon className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                {otherUser?.avatar ? (
                  <img src={otherUser.avatar} alt="avatar" className="w-10 h-10 rounded-full" />
                ) : (
                  <span>{otherUser?.displayName?.charAt(0) || 'U'}</span>
                )}
              </div>
              <div>
                <p className="font-semibold">{otherUser?.displayName || 'Usuario'}</p>
                <p className="text-sm text-gray-500">@{otherUser?.username || 'usuario'}</p>
              </div>
            </div>

            {/* Mensajes */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map(message => {
                const isOwn = message.senderId === currentUser?.uid
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-md ${isOwn ? 'bg-blue-500' : 'bg-gray-800'} rounded-2xl px-4 py-2`}>
                      <p className="text-white">{message.text}</p>
                      <p className="text-xs text-gray-300 mt-1">
                        {message.createdAt?.seconds
                          ? formatDistanceToNow(new Date(message.createdAt.seconds * 1000), { addSuffix: true })
                          : 'ahora'}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Input de mensaje */}
            <form onSubmit={sendMessage} className="p-4 border-t border-gray-800">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 bg-black border border-gray-800 rounded-full px-4 py-3 text-white outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full p-3 transition-colors"
                >
                  <PaperAirplaneIcon className="w-5 h-5" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <p className="text-xl mb-2">Selecciona una conversación</p>
              <p className="text-sm">O busca usuarios para comenzar un chat</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Messages

