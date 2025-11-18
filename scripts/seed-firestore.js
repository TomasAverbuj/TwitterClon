/**
 * Script para subir datos de ejemplo a Firestore de forma masiva
 * 
 * Uso:
 * node scripts/seed-firestore.js
 * 
 * O con npm:
 * npm run seed
 */

import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously } from 'firebase/auth'
import { getFirestore, collection, addDoc, setDoc, doc, Timestamp } from 'firebase/firestore'

// Configuración de Firebase (usa la misma que tu app)
const firebaseConfig = {
  apiKey: "AIzaSyDX1mmnyF_8VB05mqaJfgm1oAURl9zJGT0",
  authDomain: "twitter-clon-c92ed.firebaseapp.com",
  projectId: "twitter-clon-c92ed",
  storageBucket: "twitter-clon-c92ed.firebasestorage.app",
  messagingSenderId: "447617526721",
  appId: "1:447617526721:web:ed7800f1827115a08c9d40",
  measurementId: "G-TLTTKMGNMG"
}

// Inicializar Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
const auth = getAuth(app)

// Función para autenticarse
async function authenticate() {
  console.log('🔐 Autenticando...')
  try {
    await signInAnonymously(auth)
    console.log('✅ Autenticado correctamente\n')
  } catch (error) {
    console.error('❌ Error al autenticar:', error.message)
    console.error('💡 Solución: Habilita "Anonymous" en Firebase Console > Authentication > Sign-in method')
    throw error
  }
}

// Datos de ejemplo
const sampleUsers = [
  {
    id: 'user1',
    email: 'juan@example.com',
    username: 'juanperez',
    displayName: 'Juan Pérez',
    bio: 'Desarrollador web apasionado por React y Firebase 🚀',
    avatar: null,
    banner: null,
    followersCount: 150,
    followingCount: 75,
    tweetsCount: 42,
    followers: [],
    following: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isVerified: false,
    location: 'Ciudad de México, México',
    website: 'https://juanperez.dev',
    birthDate: null
  },
  {
    id: 'user2',
    email: 'maria@example.com',
    username: 'mariagarcia',
    displayName: 'María García',
    bio: 'Diseñadora UX/UI | Amante de la tecnología',
    avatar: null,
    banner: null,
    followersCount: 89,
    followingCount: 120,
    tweetsCount: 28,
    followers: [],
    following: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isVerified: true,
    location: 'Buenos Aires, Argentina',
    website: null,
    birthDate: null
  },
  {
    id: 'user3',
    email: 'carlos@example.com',
    username: 'carlosdev',
    displayName: 'Carlos Rodríguez',
    bio: 'Full Stack Developer | React, Node.js, Firebase',
    avatar: null,
    banner: null,
    followersCount: 234,
    followingCount: 156,
    tweetsCount: 67,
    followers: [],
    following: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isVerified: false,
    location: 'Madrid, España',
    website: 'https://carlosdev.com',
    birthDate: null
  }
]

const sampleTweets = [
  {
    content: '¡Acabo de crear mi primer tweet en mi clon de Twitter! 🚀 #DesarrolloWeb #React',
    imageUrl: null,
    userId: 'user1',
    username: 'juanperez',
    displayName: 'Juan Pérez',
    userAvatar: null,
    likes: 5,
    retweets: 2,
    comments: 3,
    likedBy: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isRetweet: false,
    originalTweetId: null,
    hashtags: ['DesarrolloWeb', 'React'],
    mentions: []
  },
  {
    content: 'Hermoso atardecer desde mi ventana 🌅 #Fotografia #Naturaleza',
    imageUrl: null,
    userId: 'user2',
    username: 'mariagarcia',
    displayName: 'María García',
    userAvatar: null,
    likes: 12,
    retweets: 5,
    comments: 1,
    likedBy: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isRetweet: false,
    originalTweetId: null,
    hashtags: ['Fotografia', 'Naturaleza'],
    mentions: []
  },
  {
    content: 'Trabajando en un nuevo proyecto con React y Firebase. ¡Es increíble lo que se puede hacer! 💻',
    imageUrl: null,
    userId: 'user3',
    username: 'carlosdev',
    displayName: 'Carlos Rodríguez',
    userAvatar: null,
    likes: 8,
    retweets: 3,
    comments: 2,
    likedBy: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isRetweet: false,
    originalTweetId: null,
    hashtags: [],
    mentions: []
  },
  {
    content: '¿Alguien más está aprendiendo React? ¡Compartan sus proyectos! #React #Aprendiendo',
    imageUrl: null,
    userId: 'user1',
    username: 'juanperez',
    displayName: 'Juan Pérez',
    userAvatar: null,
    likes: 15,
    retweets: 7,
    comments: 5,
    likedBy: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isRetweet: false,
    originalTweetId: null,
    hashtags: ['React', 'Aprendiendo'],
    mentions: []
  },
  {
    content: 'Diseñando una nueva interfaz. ¿Qué opinan? 🎨',
    imageUrl: null,
    userId: 'user2',
    username: 'mariagarcia',
    displayName: 'María García',
    userAvatar: null,
    likes: 20,
    retweets: 10,
    comments: 8,
    likedBy: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isRetweet: false,
    originalTweetId: null,
    hashtags: [],
    mentions: []
  }
]

const sampleCommunities = [
  {
    name: 'Desarrolladores React',
    description: 'Comunidad para desarrolladores que trabajan con React',
    creatorId: 'user1',
    creatorName: 'Juan Pérez',
    members: ['user1', 'user2', 'user3'],
    membersCount: 3,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  },
  {
    name: 'Diseñadores UX/UI',
    description: 'Comunidad de diseñadores de experiencia de usuario',
    creatorId: 'user2',
    creatorName: 'María García',
    members: ['user2', 'user1'],
    membersCount: 2,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  }
]

const sampleLists = [
  {
    name: 'Desarrolladores a seguir',
    description: 'Lista de desarrolladores que sigo',
    creatorId: 'user1',
    creatorName: 'Juan Pérez',
    members: ['user2', 'user3'],
    membersCount: 2,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  }
]

// Función para subir usuarios
async function seedUsers() {
  console.log('📤 Subiendo usuarios...')
  for (const user of sampleUsers) {
    try {
      await setDoc(doc(db, 'users', user.id), user)
      console.log(`✅ Usuario creado: ${user.username}`)
    } catch (error) {
      console.error(`❌ Error al crear usuario ${user.username}:`, error.message)
    }
  }
  console.log(`✅ ${sampleUsers.length} usuarios subidos\n`)
}

// Función para subir tweets
async function seedTweets() {
  console.log('📤 Subiendo tweets...')
  for (const tweet of sampleTweets) {
    try {
      await addDoc(collection(db, 'tweets'), tweet)
      console.log(`✅ Tweet creado: ${tweet.content.substring(0, 50)}...`)
    } catch (error) {
      console.error(`❌ Error al crear tweet:`, error.message)
    }
  }
  console.log(`✅ ${sampleTweets.length} tweets subidos\n`)
}

// Función para subir comunidades
async function seedCommunities() {
  console.log('📤 Subiendo comunidades...')
  for (const community of sampleCommunities) {
    try {
      await addDoc(collection(db, 'communities'), community)
      console.log(`✅ Comunidad creada: ${community.name}`)
    } catch (error) {
      console.error(`❌ Error al crear comunidad ${community.name}:`, error.message)
    }
  }
  console.log(`✅ ${sampleCommunities.length} comunidades subidas\n`)
}

// Función para subir listas
async function seedLists() {
  console.log('📤 Subiendo listas...')
  for (const list of sampleLists) {
    try {
      await addDoc(collection(db, 'lists'), list)
      console.log(`✅ Lista creada: ${list.name}`)
    } catch (error) {
      console.error(`❌ Error al crear lista ${list.name}:`, error.message)
    }
  }
  console.log(`✅ ${sampleLists.length} listas subidas\n`)
}

// Función principal
async function seedDatabase() {
  console.log('🚀 Iniciando carga de datos en Firestore...\n')
  
  try {
    // Autenticarse primero
    await authenticate()
    
    await seedUsers()
    await seedTweets()
    await seedCommunities()
    await seedLists()
    
    console.log('✅ ¡Datos cargados exitosamente!')
    console.log('\n📊 Resumen:')
    console.log(`   - ${sampleUsers.length} usuarios`)
    console.log(`   - ${sampleTweets.length} tweets`)
    console.log(`   - ${sampleCommunities.length} comunidades`)
    console.log(`   - ${sampleLists.length} listas`)
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Error general:', error)
    process.exit(1)
  }
}

// Ejecutar
seedDatabase()

