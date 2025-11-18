import { useState } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'
import { addDoc, collection, updateDoc, doc, increment } from 'firebase/firestore'
import { db } from '../firebase/config'
import { cloudinaryConfig, CLOUDINARY_IMAGE_UPLOAD_URL } from '../config/cloudinary'
import { PhotoIcon } from '@heroicons/react/24/outline'

function CommentModal({ tweet, onClose }) {
  const { currentUser } = useAuth()
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen debe ser menor a 5MB')
        return
      }
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if ((!content.trim() && !image) || !currentUser) return

    setIsLoading(true)
    try {
      let imageUrl = null

      // Subir imagen si existe
      if (image) {
        const formData = new FormData()
        formData.append('file', image)
        formData.append('upload_preset', cloudinaryConfig.uploadPreset)
        formData.append('folder', 'twitter-clone/comments')
        // Optimizaciones de imagen
        formData.append('transformation', `q_auto:good,f_auto,w_1920,c_limit`)
        
        const response = await fetch(CLOUDINARY_IMAGE_UPLOAD_URL, {
          method: 'POST',
          body: formData
        })
        
        if (!response.ok) {
          throw new Error('Error al subir imagen')
        }
        
        const data = await response.json()
        imageUrl = data.secure_url
      }

      // Crear comentario
      await addDoc(collection(db, 'comments'), {
        content: content.trim(),
        imageUrl: imageUrl || null,
        tweetId: tweet.id,
        userId: currentUser.uid,
        username: currentUser.email?.split('@')[0],
        displayName: currentUser.displayName || currentUser.email?.split('@')[0],
        userAvatar: currentUser.photoURL || null,
        likes: 0,
        likedBy: [],
        createdAt: new Date(),
        updatedAt: new Date()
      })

      // Incrementar contador de comentarios en el tweet
      await updateDoc(doc(db, 'tweets', tweet.id), {
        comments: increment(1)
      })

      // Crear notificación
      if (tweet.userId !== currentUser.uid) {
        await addDoc(collection(db, 'notifications'), {
          userId: tweet.userId,
          type: 'comment',
          fromUserId: currentUser.uid,
          fromUsername: currentUser.email?.split('@')[0] || 'usuario',
          fromAvatar: currentUser.photoURL || null,
          tweetId: tweet.id,
          isRead: false,
          createdAt: new Date()
        })
      }

      // Reset y cerrar
      setContent('')
      setImage(null)
      setImagePreview(null)
      onClose()
    } catch (error) {
      console.error('Error al comentar:', error)
      alert('Error al comentar. Intenta nuevamente.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-black rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-800" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-black border-b border-gray-800 p-4 flex items-center justify-between">
          <button onClick={onClose} className="hover:bg-gray-900 rounded-full p-2 transition-colors">
            <XMarkIcon className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold">Comentar</h2>
          <div className="w-9"></div>
        </div>

        {/* Tweet original */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex gap-3">
            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
              {tweet.userAvatar ? (
                <img src={tweet.userAvatar} alt="avatar" className="w-10 h-10 rounded-full" />
              ) : (
                <span>{tweet.username?.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold">{tweet.displayName || tweet.username}</span>
                <span className="text-gray-500 text-sm">@{tweet.username}</span>
              </div>
              <p className="text-gray-300">{tweet.content}</p>
            </div>
          </div>
        </div>

        {/* Formulario de comentario */}
        <form onSubmit={handleSubmit} className="p-4">
          <div className="flex gap-3">
            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt="avatar" className="w-10 h-10 rounded-full" />
              ) : (
                <span>{currentUser?.email?.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="flex-1">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Twittea tu respuesta"
                className="w-full bg-transparent text-white placeholder-gray-500 outline-none resize-none text-lg"
                rows={4}
                maxLength={280}
              />
              
              {imagePreview && (
                <div className="relative mt-3 rounded-2xl overflow-hidden border border-gray-800">
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null)
                      setImagePreview(null)
                    }}
                    className="absolute top-2 left-2 bg-black/75 hover:bg-black/90 text-white rounded-full p-1 z-10"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                  <img src={imagePreview} alt="Preview" className="w-full max-h-64 object-contain" />
                </div>
              )}

              <div className="flex items-center justify-between mt-4">
                <input
                  type="file"
                  onChange={handleImageChange}
                  accept="image/*"
                  className="hidden"
                  id="comment-image-upload"
                />
                <label
                  htmlFor="comment-image-upload"
                  className="cursor-pointer text-blue-500 hover:text-blue-400 transition-colors"
                >
                  <PhotoIcon className="w-5 h-5" />
                </label>
                <button
                  type="submit"
                  disabled={(!content.trim() && !image) || isLoading || content.length > 280}
                  className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-full transition-colors"
                >
                  {isLoading ? 'Comentando...' : 'Responder'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CommentModal



