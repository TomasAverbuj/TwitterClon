import { useState, useEffect, useRef } from 'react'
import { XMarkIcon, PhotoIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'
import { doc, updateDoc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { updateProfile } from 'firebase/auth'
import { auth } from '../firebase/config'
import { 
  cloudinaryConfig, 
  CLOUDINARY_IMAGE_UPLOAD_URL,
  CLOUDINARY_TRANSFORMATIONS
} from '../config/cloudinary'

function EditProfileModal({ isOpen, onClose }) {
  const { currentUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  // Form state
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [location, setLocation] = useState('')
  const [website, setWebsite] = useState('')
  const [birthDate, setBirthDate] = useState('')
  
  // Images
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [bannerPreview, setBannerPreview] = useState(null)
  const [avatarFile, setAvatarFile] = useState(null)
  const [bannerFile, setBannerFile] = useState(null)
  
  const avatarInputRef = useRef(null)
  const bannerInputRef = useRef(null)

  useEffect(() => {
    if (isOpen && currentUser) {
      loadUserData()
    }
  }, [isOpen, currentUser])

  const loadUserData = async () => {
    if (!currentUser) return
    
    try {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid))
      if (userDoc.exists()) {
        const data = userDoc.data()
        setDisplayName(data.displayName || currentUser.displayName || '')
        setUsername(data.username || currentUser.email?.split('@')[0] || '')
        setBio(data.bio || '')
        setLocation(data.location || '')
        setWebsite(data.website || '')
        setBirthDate(data.birthDate ? new Date(data.birthDate.seconds * 1000).toISOString().split('T')[0] : '')
        setAvatarPreview(data.avatar || currentUser.photoURL || null)
        setBannerPreview(data.banner || null)
      } else {
        // Si no existe, usar datos de auth
        setDisplayName(currentUser.displayName || '')
        setUsername(currentUser.email?.split('@')[0] || '')
        setAvatarPreview(currentUser.photoURL || null)
      }
    } catch (error) {
      console.error('Error al cargar datos:', error)
    }
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validar tamaño (máximo 3MB para avatares)
      if (file.size > 3 * 1024 * 1024) {
        alert('La imagen del avatar debe ser menor a 3MB')
        return
      }
      
      // Validar tipo
      if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona un archivo de imagen')
        return
      }
      
      setAvatarFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleBannerChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validar tamaño (máximo 5MB para banners)
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen del banner debe ser menor a 5MB')
        return
      }
      
      // Validar tipo
      if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona un archivo de imagen')
        return
      }
      
      setBannerFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setBannerPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const uploadImage = async (file, folder, type = 'image') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', cloudinaryConfig.uploadPreset)
    formData.append('folder', `twitter-clone/${folder}`)
    
    // NO usar 'eager' con upload presets sin firmar (unsigned)
    // Las transformaciones se aplicarán en la URL después del upload
    
    const response = await fetch(CLOUDINARY_IMAGE_UPLOAD_URL, {
      method: 'POST',
      body: formData
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('Error de Cloudinary:', errorData)
      throw new Error(`Error al subir imagen: ${errorData.error?.message || response.statusText}`)
    }
    
    const data = await response.json()
    
    // Aplicar transformaciones directamente en la URL después del upload
    // Formato: https://res.cloudinary.com/cloud_name/image/upload/transformations/public_id
    let transformedUrl = data.secure_url
    
    if (type === 'avatar') {
      // Avatar: 400x400, formato auto, calidad optimizada, detección de cara
      // Extraer el public_id de la URL
      const urlParts = data.secure_url.split('/upload/')
      if (urlParts.length === 2) {
        const publicId = urlParts[1]
        transformedUrl = `https://res.cloudinary.com/${cloudinaryConfig.cloudName}/image/upload/w_400,h_400,c_fill,g_face,q_auto:good,f_auto/${publicId}`
      }
    } else if (type === 'banner') {
      // Banner: 1500x500, formato auto, calidad optimizada
      const urlParts = data.secure_url.split('/upload/')
      if (urlParts.length === 2) {
        const publicId = urlParts[1]
        transformedUrl = `https://res.cloudinary.com/${cloudinaryConfig.cloudName}/image/upload/w_1500,h_500,c_fill,q_auto:good,f_auto/${publicId}`
      }
    } else {
      // Imagen general: máximo 1920px, calidad optimizada
      const urlParts = data.secure_url.split('/upload/')
      if (urlParts.length === 2) {
        const publicId = urlParts[1]
        transformedUrl = `https://res.cloudinary.com/${cloudinaryConfig.cloudName}/image/upload/w_1920,c_limit,q_auto:good,f_auto/${publicId}`
      }
    }
    
    return transformedUrl
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!currentUser) return

    setLoading(true)
    setUploading(true)

    try {
      let avatarUrl = avatarPreview
      let bannerUrl = bannerPreview

      // Subir avatar si hay archivo nuevo
      if (avatarFile) {
        avatarUrl = await uploadImage(avatarFile, 'avatars', 'avatar')
        // Actualizar avatar en Firebase Auth
        await updateProfile(auth.currentUser, {
          photoURL: avatarUrl
        })
      }

      // Subir banner si hay archivo nuevo
      if (bannerFile) {
        bannerUrl = await uploadImage(bannerFile, 'banners', 'banner')
      }

      // Actualizar displayName en Firebase Auth
      if (displayName !== currentUser.displayName) {
        await updateProfile(auth.currentUser, {
          displayName: displayName
        })
      }

      // Actualizar en Firestore
      const userRef = doc(db, 'users', currentUser.uid)
      const userDoc = await getDoc(userRef)
      
      const updateData = {
        displayName: displayName,
        username: username,
        bio: bio || null,
        location: location || null,
        website: website || null,
        avatar: avatarUrl,
        banner: bannerUrl || null,
        updatedAt: new Date()
      }

      if (birthDate) {
        updateData.birthDate = new Date(birthDate)
      }

      // Usar setDoc con merge para crear o actualizar
      await setDoc(userRef, {
        ...updateData,
        email: currentUser.email,
        followersCount: userDoc.exists() ? userDoc.data().followersCount || 0 : 0,
        followingCount: userDoc.exists() ? userDoc.data().followingCount || 0 : 0,
        tweetsCount: userDoc.exists() ? userDoc.data().tweetsCount || 0 : 0,
        followers: userDoc.exists() ? userDoc.data().followers || [] : [],
        following: userDoc.exists() ? userDoc.data().following || [] : [],
        isVerified: userDoc.exists() ? userDoc.data().isVerified || false : false,
        createdAt: userDoc.exists() ? userDoc.data().createdAt : new Date()
      }, { merge: true })

      onClose()
      // Recargar página para ver cambios
      window.location.reload()
    } catch (error) {
      console.error('Error al actualizar perfil:', error)
      alert('Error al actualizar perfil. Intenta nuevamente.')
    } finally {
      setLoading(false)
      setUploading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-black rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-800" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-black border-b border-gray-800 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="hover:bg-gray-900 rounded-full p-2 transition-colors">
              <XMarkIcon className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold">Editar perfil</h2>
          </div>
          <button
            onClick={handleSubmit}
            disabled={loading || uploading || !displayName.trim()}
            className="bg-white text-black px-4 py-2 rounded-full font-bold hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {uploading ? 'Subiendo...' : loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Banner */}
          <div className="relative -mx-4 -mt-4 h-48 bg-gray-800">
            {bannerPreview && (
              <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <input
                type="file"
                ref={bannerInputRef}
                onChange={handleBannerChange}
                accept="image/*"
                className="hidden"
                id="banner-upload"
              />
              <label
                htmlFor="banner-upload"
                className="bg-black/75 hover:bg-black/90 text-white rounded-full px-4 py-2 cursor-pointer flex items-center gap-2 transition-colors"
              >
                <PhotoIcon className="w-5 h-5" />
                {bannerPreview ? 'Cambiar banner' : 'Agregar banner'}
              </label>
            </div>
          </div>

          {/* Avatar */}
          <div className="relative -mt-16 ml-4">
            <div className="relative w-32 h-32 rounded-full border-4 border-black overflow-hidden bg-gray-800">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-800">
                  <span className="text-4xl text-gray-400">
                    {displayName?.charAt(0)?.toUpperCase() || currentUser?.email?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                <input
                  type="file"
                  ref={avatarInputRef}
                  onChange={handleAvatarChange}
                  accept="image/*"
                  className="hidden"
                  id="avatar-upload"
                />
                <label htmlFor="avatar-upload" className="cursor-pointer">
                  <PhotoIcon className="w-6 h-6 text-white" />
                </label>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4 pt-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Nombre
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                placeholder="Tu nombre"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                maxLength={15}
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                placeholder="username"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Solo letras, números y guiones bajos</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Biografía
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={160}
                rows={3}
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500 resize-none"
                placeholder="Cuéntanos sobre ti"
              />
              <p className="text-xs text-gray-500 mt-1">{bio.length}/160</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Ubicación
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={30}
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                placeholder="Ciudad, País"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Sitio web
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Fecha de nacimiento
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProfileModal

