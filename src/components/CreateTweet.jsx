import { useState, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { addDoc, collection } from 'firebase/firestore'
import { db } from '../firebase/config'
import { 
  PhotoIcon, 
  XMarkIcon, 
  VideoCameraIcon,
  FaceSmileIcon,
  CalendarDaysIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'
import { 
  cloudinaryConfig, 
  CLOUDINARY_IMAGE_UPLOAD_URL,
  CLOUDINARY_VIDEO_UPLOAD_URL,
  CLOUDINARY_TRANSFORMATIONS
} from '../config/cloudinary'
import EmojiPicker from './EmojiPicker'
import GifPicker from './GifPicker'
import PollCreator from './PollCreator'

function CreateTweet({ parentId = null, placeholder = "¿Qué está pasando?", onSuccess }) {
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [video, setVideo] = useState(null)
  const [videoPreview, setVideoPreview] = useState(null)
  const [gifUrl, setGifUrl] = useState(null)
  const [poll, setPoll] = useState(null)
  const [scheduledDate, setScheduledDate] = useState(null)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showGifPicker, setShowGifPicker] = useState(false)
  const [showPollCreator, setShowPollCreator] = useState(false)
  const [showSchedulePicker, setShowSchedulePicker] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const { currentUser } = useAuth()
  const fileInputRef = useRef(null)
  const videoInputRef = useRef(null)
  const videoElementRef = useRef(null)
  const textareaRef = useRef(null)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen debe ser menor a 5MB')
        return
      }
      
      // Si hay video, removerlo
      if (video) {
        setVideo(null)
        setVideoPreview(null)
        if (videoInputRef.current) {
          videoInputRef.current.value = ''
        }
      }
      
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleVideoChange = async (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validar tamaño (máximo 10MB para videos)
      if (file.size > 10 * 1024 * 1024) {
        alert('El video debe ser menor a 10MB')
        return
      }
      
      // Validar tipo
      if (!file.type.startsWith('video/')) {
        alert('Por favor selecciona un archivo de video')
        return
      }
      
      // Validar duración (máximo 5 segundos)
      const video = document.createElement('video')
      video.preload = 'metadata'
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src)
        const duration = video.duration
        if (duration > 5) {
          alert('El video debe tener máximo 5 segundos de duración')
          return
        }
        
        // Si hay imagen, removerla
        if (image) {
          setImage(null)
          setImagePreview(null)
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
        }
        
        setVideo(file)
        const videoUrl = URL.createObjectURL(file)
        setVideoPreview(videoUrl)
      }
      video.src = URL.createObjectURL(file)
    }
  }

  const removeImage = () => {
    setImage(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeVideo = () => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview)
    }
    setVideo(null)
    setVideoPreview(null)
    if (videoInputRef.current) {
      videoInputRef.current.value = ''
    }
  }

  const removeGif = () => {
    setGifUrl(null)
  }

  const removePoll = () => {
    setPoll(null)
  }

  const handleEmojiSelect = (emoji) => {
    const textarea = textareaRef.current
    if (textarea) {
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const newContent = content.substring(0, start) + emoji + content.substring(end)
      setContent(newContent)
      // Restaurar cursor después del emoji
      setTimeout(() => {
        textarea.focus()
        textarea.setSelectionRange(start + emoji.length, start + emoji.length)
      }, 0)
    } else {
      setContent(content + emoji)
    }
    setShowEmojiPicker(false)
  }

  const handleGifSelect = (url) => {
    setGifUrl(url)
    // Remover otros medios si hay GIF
    if (image) {
      setImage(null)
      setImagePreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
    if (video) {
      removeVideo()
    }
    setShowGifPicker(false)
  }

  const handlePollCreate = (pollData) => {
    setPoll(pollData)
    // Remover otros medios si hay encuesta
    if (image) {
      setImage(null)
      setImagePreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
    if (video) {
      removeVideo()
    }
    if (gifUrl) {
      setGifUrl(null)
    }
    setShowPollCreator(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if ((!content.trim() && !image && !video && !gifUrl && !poll) || !currentUser) return

    setIsLoading(true)
    
    // Determinar fecha programada
    const now = new Date()
    const scheduledDateTime = scheduledDate ? new Date(scheduledDate) : null
    const isScheduled = scheduledDateTime && scheduledDateTime > now
    
    try {
      let imageUrl = null
      let videoUrl = null

      // Subir imagen a Cloudinary si existe
      if (image) {
        setUploadProgress(20)
        const formData = new FormData()
        formData.append('file', image)
        formData.append('upload_preset', cloudinaryConfig.uploadPreset)
        formData.append('folder', 'twitter-clone/tweets')
        // Optimizaciones de imagen - usar formato correcto para Cloudinary
        // Nota: Las transformaciones se pueden aplicar en el upload preset o aquí
        // Si el preset ya tiene transformaciones, no es necesario agregarlas aquí
        
        const response = await fetch(CLOUDINARY_IMAGE_UPLOAD_URL, {
          method: 'POST',
          body: formData
        })
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: { message: 'Error desconocido' } }))
          console.error('Error de Cloudinary:', errorData)
          throw new Error(`Error al subir imagen: ${errorData.error?.message || 'Error desconocido'}`)
        }
        
        const data = await response.json()
        imageUrl = data.secure_url
        setUploadProgress(50)
      }

      // Subir video a Cloudinary si existe
      if (video) {
        setUploadProgress(20)
        const formData = new FormData()
        formData.append('file', video)
        formData.append('upload_preset', cloudinaryConfig.uploadPreset)
        formData.append('folder', 'twitter-clone/tweets/videos')
        // Nota: Las transformaciones de video se pueden configurar en el upload preset
        // Si el preset ya tiene transformaciones, no es necesario agregarlas aquí
        
        const response = await fetch(CLOUDINARY_VIDEO_UPLOAD_URL, {
          method: 'POST',
          body: formData
        })
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: { message: 'Error desconocido' } }))
          console.error('Error de Cloudinary:', errorData)
          throw new Error(`Error al subir video: ${errorData.error?.message || 'Error desconocido'}`)
        }
        
        const data = await response.json()
        videoUrl = data.secure_url
        setUploadProgress(50)
      }

      // Extraer hashtags y mentions del contenido
      const hashtags = content.match(/#\w+/g)?.map(tag => tag.substring(1)) || []
      const mentions = content.match(/@\w+/g)?.map(mention => mention.substring(1)) || []

      // Determinar fecha de creación (ahora o programado)
      const createdAt = scheduledDateTime || now

      // Crear tweet con todos los campos del esquema
      const tweetData = {
        content: content.trim(),
        imageUrl: imageUrl || null,
        videoUrl: videoUrl || null,
        gifUrl: gifUrl || null,
        poll: poll || null,
        userId: currentUser.uid,
        username: currentUser.email?.split('@')[0],
        displayName: currentUser.displayName || currentUser.email?.split('@')[0],
        userAvatar: currentUser.photoURL || null,
        likes: 0,
        retweets: 0,
        comments: 0,
        likedBy: [],
        createdAt: createdAt,
        updatedAt: new Date(),
        isRetweet: false,
        originalTweetId: null,
        parentId: parentId || null, // Si es un comentario, tiene parentId
        hashtags: hashtags,
        mentions: mentions,
        isScheduled: isScheduled,
        scheduledFor: scheduledDateTime || null
      }

      await addDoc(collection(db, 'tweets'), tweetData)

      // Reset form
      setContent('')
      setImage(null)
      setImagePreview(null)
      setVideo(null)
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview)
      }
      setVideoPreview(null)
      setGifUrl(null)
      setPoll(null)
      setScheduledDate(null)
      setUploadProgress(0)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      if (videoInputRef.current) {
        videoInputRef.current.value = ''
      }
      
      if (scheduledDateTime) {
        alert(`Tweet programado para ${scheduledDateTime.toLocaleString('es-ES')}`)
      } else {
        // Llamar callback de éxito si existe
        if (onSuccess) {
          onSuccess()
        }
      }
    } catch (error) {
      console.error('Error al crear tweet:', error)
      const errorMessage = error.message || 'Error desconocido'
      alert(`Error al crear el tweet: ${errorMessage}`)
    } finally {
      setIsLoading(false)
      setUploadProgress(0)
    }
  }

  return (
    <div className={`${!parentId ? 'border-b border-gray-800' : ''} p-3 sm:p-4`}>
      <form onSubmit={handleSubmit} className="flex gap-3 sm:gap-4">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
          {currentUser?.photoURL ? (
            <img src={currentUser.photoURL} alt="avatar" className="w-10 h-10 sm:w-12 sm:h-12 rounded-full" />
          ) : (
            <span className="text-base sm:text-lg">{currentUser?.email?.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent text-white placeholder-gray-500 outline-none resize-none text-base sm:text-lg"
            rows={3}
            maxLength={280}
          />
          
          {/* Vista previa de imagen */}
          {imagePreview && (
            <div className="relative mt-3 rounded-2xl overflow-hidden border border-gray-800">
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 left-2 bg-black/75 hover:bg-black/90 text-white rounded-full p-1 z-10"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
              <img src={imagePreview} alt="Preview" className="w-full max-h-96 object-contain" />
            </div>
          )}

          {/* Vista previa de video */}
          {videoPreview && (
            <div className="relative mt-3 rounded-2xl overflow-hidden border border-gray-800">
              <button
                type="button"
                onClick={removeVideo}
                className="absolute top-2 left-2 bg-black/75 hover:bg-black/90 text-white rounded-full p-1 z-10"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
              <video
                ref={videoElementRef}
                src={videoPreview}
                controls
                className="w-full max-h-96 object-contain"
              />
            </div>
          )}

          {/* Vista previa de GIF */}
          {gifUrl && (
            <div className="relative mt-3 rounded-2xl overflow-hidden border border-gray-800">
              <button
                type="button"
                onClick={removeGif}
                className="absolute top-2 left-2 bg-black/75 hover:bg-black/90 text-white rounded-full p-1 z-10"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
              <img src={gifUrl} alt="GIF" className="w-full max-h-96 object-contain" />
            </div>
          )}

          {/* Vista previa de encuesta */}
          {poll && (
            <div className="relative mt-3 rounded-2xl border border-gray-800 p-4 bg-gray-900/50">
              <button
                type="button"
                onClick={removePoll}
                className="absolute top-2 right-2 bg-black/75 hover:bg-black/90 text-white rounded-full p-1 z-10"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
              <p className="font-semibold mb-3">{poll.question}</p>
              <div className="space-y-2">
                {poll.options.map((option, index) => (
                  <div key={index} className="bg-gray-800 rounded-lg p-3 text-sm">
                    {option}
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Duración: {poll.duration} día{poll.duration > 1 ? 's' : ''}
              </p>
            </div>
          )}

          {/* Indicador de tweet programado */}
          {scheduledDate && (
            <div className="mt-3 flex items-center gap-2 text-blue-500 text-sm">
              <CalendarDaysIcon className="w-4 h-4" />
              <span>Programado para {new Date(scheduledDate).toLocaleString('es-ES')}</span>
              <button
                type="button"
                onClick={() => setScheduledDate(null)}
                className="text-gray-500 hover:text-white"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Barra de progreso */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="mt-2">
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">Subiendo imagen... {Math.round(uploadProgress)}%</p>
            </div>
          )}

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-4">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer text-blue-500 hover:text-blue-400 transition-colors"
                title="Subir imagen"
              >
                <PhotoIcon className="w-5 h-5" />
              </label>
              
              {!parentId && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowGifPicker(true)}
                    className="text-blue-500 hover:text-blue-400 transition-colors"
                    title="Buscar GIF"
                  >
                    <span className="text-lg font-bold">GIF</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setShowPollCreator(true)}
                    className="text-blue-500 hover:text-blue-400 transition-colors"
                    title="Crear encuesta"
                  >
                    <ChartBarIcon className="w-5 h-5" />
                  </button>
                </>
              )}
              
              <button
                type="button"
                onClick={() => setShowEmojiPicker(true)}
                className="text-blue-500 hover:text-blue-400 transition-colors"
                title="Agregar emoji"
              >
                <FaceSmileIcon className="w-5 h-5" />
              </button>
              
              {!parentId && (
                <>
                  <input
                    type="file"
                    ref={videoInputRef}
                    onChange={handleVideoChange}
                    accept="video/*"
                    className="hidden"
                    id="video-upload"
                  />
                  <label
                    htmlFor="video-upload"
                    className="cursor-pointer text-blue-500 hover:text-blue-400 transition-colors"
                    title="Subir video (máx 5 seg)"
                  >
                    <VideoCameraIcon className="w-5 h-5" />
                  </label>
                  
                  <button
                    type="button"
                    onClick={() => setShowSchedulePicker(true)}
                    className="text-blue-500 hover:text-blue-400 transition-colors"
                    title="Programar tweet"
                  >
                    <CalendarDaysIcon className="w-5 h-5" />
                  </button>
                </>
              )}
              
              <span className={`text-sm ${content.length > 260 ? 'text-yellow-500' : 'text-gray-500'}`}>
                {content.length}/280
              </span>
            </div>
            <button
              type="submit"
              disabled={(!content.trim() && !image && !video && !gifUrl && !poll) || isLoading || content.length > 280}
              className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-full transition-colors"
            >
              {isLoading ? (uploadProgress > 0 ? `Subiendo... ${Math.round(uploadProgress)}%` : 'Twitteando...') : scheduledDate ? 'Programar' : 'Twittear'}
            </button>
          </div>
        </div>
      </form>

      {/* Modales */}
      {showEmojiPicker && (
        <EmojiPicker
          onEmojiSelect={handleEmojiSelect}
          onClose={() => setShowEmojiPicker(false)}
        />
      )}

      {showGifPicker && (
        <GifPicker
          onGifSelect={handleGifSelect}
          onClose={() => setShowGifPicker(false)}
        />
      )}

      {showPollCreator && (
        <PollCreator
          onPollCreate={handlePollCreate}
          onClose={() => setShowPollCreator(false)}
        />
      )}

      {showSchedulePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowSchedulePicker(false)}>
          <div 
            className="bg-black rounded-2xl w-full max-w-md border border-gray-800 shadow-xl p-6" 
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-4">Programar tweet</h3>
            <input
              type="datetime-local"
              min={new Date().toISOString().slice(0, 16)}
              onChange={(e) => {
                if (e.target.value) {
                  setScheduledDate(new Date(e.target.value).toISOString())
                }
              }}
              className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowSchedulePicker(false)}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-full transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (scheduledDate) {
                    setShowSchedulePicker(false)
                  }
                }}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full transition-colors"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CreateTweet

