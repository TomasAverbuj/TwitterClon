import { useState, useEffect } from 'react'
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'
import { formatDistanceToNow } from 'date-fns'
import { HeartIcon, ArrowPathIcon, ChatBubbleLeftIcon, UserPlusIcon } from '@heroicons/react/24/outline'

function Notifications() {
  const { currentUser } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentUser) return

    // Usar solo where, sin orderBy para evitar necesidad de índice
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', currentUser.uid)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notificationsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      // Ordenar manualmente por fecha
      const sorted = notificationsData.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0
        const bTime = b.createdAt?.seconds || 0
        return bTime - aTime
      })
      setNotifications(sorted)
      setLoading(false)
    }, (error) => {
      console.error('Error al cargar notificaciones:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [currentUser])

  const markAsRead = async (notificationId) => {
    await updateDoc(doc(db, 'notifications', notificationId), {
      isRead: true
    })
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return <HeartIcon className="w-6 h-6 text-red-500" />
      case 'retweet':
        return <ArrowPathIcon className="w-6 h-6 text-green-500" />
      case 'comment':
        return <ChatBubbleLeftIcon className="w-6 h-6 text-blue-500" />
      case 'follow':
        return <UserPlusIcon className="w-6 h-6 text-blue-500" />
      default:
        return null
    }
  }

  const getNotificationText = (notification) => {
    switch (notification.type) {
      case 'like':
        return `le dio like a tu tweet`
      case 'retweet':
        return `retwitteó tu tweet`
      case 'comment':
        return `comentó en tu tweet`
      case 'follow':
        return `empezó a seguirte`
      default:
        return 'interactuó contigo'
    }
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div>
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10">
        <h2 className="text-xl font-bold">Notificaciones</h2>
        {unreadCount > 0 && (
          <p className="text-sm text-gray-500 mt-1">{unreadCount} no leídas</p>
        )}
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500">Cargando notificaciones...</div>
      ) : notifications.length === 0 ? (
        <div className="p-8 text-center text-gray-500">No hay notificaciones aún</div>
      ) : (
        <div>
          {notifications.map(notification => {
            const timeAgo = notification.createdAt?.seconds 
              ? formatDistanceToNow(new Date(notification.createdAt.seconds * 1000), {
                  addSuffix: true
                })
              : 'hace un momento'

            return (
              <div
                key={notification.id}
                onClick={() => !notification.isRead && markAsRead(notification.id)}
                className={`border-b border-gray-800 p-4 hover:bg-gray-900 transition-colors cursor-pointer ${
                  !notification.isRead ? 'bg-gray-900/50' : ''
                }`}
              >
                <div className="flex gap-3">
                  <div className="flex-shrink-0">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {notification.fromAvatar ? (
                        <img 
                          src={notification.fromAvatar} 
                          alt="avatar" 
                          className="w-10 h-10 rounded-full"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                          <span>{notification.fromUsername?.charAt(0).toUpperCase()}</span>
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-white">
                          <span className="font-bold">{notification.fromUsername}</span>{' '}
                          {getNotificationText(notification)}
                        </p>
                        <p className="text-gray-500 text-sm">{timeAgo}</p>
                      </div>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Notifications

