// Configuración de Cloudinary
// IMPORTANTE: Obtén estas credenciales desde tu cuenta de Cloudinary
// https://cloudinary.com/console

export const cloudinaryConfig = {
  cloudName: 'dbcnyzd4s', // Tu Cloud Name
  uploadPreset: 'twitter-clone' // Upload Preset configurado
}

// URLs base para uploads
export const CLOUDINARY_IMAGE_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`
export const CLOUDINARY_VIDEO_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/video/upload`

// Transformaciones para optimización
export const CLOUDINARY_TRANSFORMATIONS = {
  // Imágenes: calidad 80%, formato auto, máximo 1920px
  image: {
    quality: 'auto:good',
    fetch_format: 'auto',
    width: 1920,
    crop: 'limit'
  },
  // Videos: calidad media, máximo 720p, 5 segundos
  video: {
    quality: 'auto:good',
    width: 1280,
    height: 720,
    crop: 'limit',
    duration: 5,
    video_codec: 'h264',
    audio_codec: 'aac'
  },
  // Avatar: 400x400, formato webp
  avatar: {
    width: 400,
    height: 400,
    crop: 'fill',
    gravity: 'face',
    quality: 'auto:good',
    fetch_format: 'auto'
  },
  // Banner: 1500x500, formato auto
  banner: {
    width: 1500,
    height: 500,
    crop: 'fill',
    quality: 'auto:good',
    fetch_format: 'auto'
  }
}

