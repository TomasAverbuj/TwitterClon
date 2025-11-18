/**
 * Script para subir datos de ejemplo a Firestore usando BATCH (más rápido)
 * 
 * Uso:
 * node scripts/seed-firestore-batch.js
 * 
 * Ventajas del batch:
 * - Más rápido (sube múltiples documentos en una sola operación)
 * - Transaccional (si falla uno, falla todo)
 * - Límite: 500 documentos por batch
 */

import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously } from 'firebase/auth'
import { getFirestore, collection, writeBatch, doc, setDoc, Timestamp } from 'firebase/firestore'

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDX1mmnyF_8VB05mqaJfgm1oAURl9zJGT0",
  authDomain: "twitter-clon-c92ed.firebaseapp.com",
  projectId: "twitter-clon-c92ed",
  storageBucket: "twitter-clon-c92ed.firebasestorage.app",
  messagingSenderId: "447617526721",
  appId: "1:447617526721:web:ed7800f1827115a08c9d40",
  measurementId: "G-TLTTKMGNMG"
}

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

// Función para crear múltiples usuarios
function createUsers(count = 10) {
  const users = []
  for (let i = 1; i <= count; i++) {
    users.push({
      id: `user${i}`,
      email: `usuario${i}@example.com`,
      username: `usuario${i}`,
      displayName: `Usuario ${i}`,
      bio: `Biografía del usuario ${i}`,
      avatar: null,
      banner: null,
      followersCount: Math.floor(Math.random() * 500),
      followingCount: Math.floor(Math.random() * 300),
      tweetsCount: Math.floor(Math.random() * 100),
      followers: [],
      following: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      isVerified: Math.random() > 0.8, // 20% verificados
      location: null,
      website: null,
      birthDate: null
    })
  }
  return users
}

// Función para crear múltiples tweets
function createTweets(count = 20, userIds) {
  const tweets = []
  const contents = [
    '¡Hola mundo! Mi primer tweet 🚀',
    'Trabajando en un nuevo proyecto #DesarrolloWeb',
    'Aprendiendo React y Firebase 💻',
    'Diseñando interfaces increíbles 🎨',
    'Compartiendo conocimiento sobre desarrollo web',
    '¿Alguien más está aprendiendo programación?',
    'Nuevo día, nuevas oportunidades 🌅',
    'La tecnología avanza muy rápido 🚀',
    'Comunidad de desarrolladores es lo mejor 👥',
    'Construyendo el futuro, un código a la vez 💻'
  ]
  
  for (let i = 0; i < count; i++) {
    const randomUser = userIds[Math.floor(Math.random() * userIds.length)]
    tweets.push({
      content: contents[Math.floor(Math.random() * contents.length)],
      imageUrl: null,
      userId: randomUser.id,
      username: randomUser.username,
      displayName: randomUser.displayName,
      userAvatar: null,
      likes: Math.floor(Math.random() * 100),
      retweets: Math.floor(Math.random() * 50),
      comments: Math.floor(Math.random() * 30),
      likedBy: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      isRetweet: false,
      originalTweetId: null,
      hashtags: [],
      mentions: []
    })
  }
  return tweets
}

// Función para subir datos en batches
async function seedWithBatch() {
  console.log('🚀 Iniciando carga masiva de datos con BATCH...\n')
  
  const BATCH_LIMIT = 500 // Límite de Firestore
  
  try {
    // Autenticarse primero
    await authenticate()
    
    // 1. Crear usuarios
    console.log('📤 Creando usuarios...')
    const users = createUsers(10)
    const userBatch = writeBatch(db)
    
    users.forEach(user => {
      const userRef = doc(db, 'users', user.id)
      userBatch.set(userRef, user)
    })
    
    await userBatch.commit()
    console.log(`✅ ${users.length} usuarios creados\n`)
    
    // 2. Crear tweets
    console.log('📤 Creando tweets...')
    const tweets = createTweets(50, users)
    
    // Dividir en batches si es necesario
    for (let i = 0; i < tweets.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db)
      const chunk = tweets.slice(i, i + BATCH_LIMIT)
      
      chunk.forEach(tweet => {
        const tweetRef = doc(collection(db, 'tweets'))
        batch.set(tweetRef, tweet)
      })
      
      await batch.commit()
      console.log(`✅ Batch ${Math.floor(i / BATCH_LIMIT) + 1}: ${chunk.length} tweets creados`)
    }
    
    console.log(`\n✅ Total: ${tweets.length} tweets creados\n`)
    
    // 3. Crear comunidades
    console.log('📤 Creando comunidades...')
    const communities = [
      {
        name: 'Desarrolladores React',
        description: 'Comunidad para desarrolladores React',
        creatorId: users[0].id,
        creatorName: users[0].displayName,
        members: [users[0].id, users[1].id],
        membersCount: 2,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      },
      {
        name: 'Diseñadores UX/UI',
        description: 'Comunidad de diseñadores',
        creatorId: users[1].id,
        creatorName: users[1].displayName,
        members: [users[1].id],
        membersCount: 1,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      }
    ]
    
    const communityBatch = writeBatch(db)
    communities.forEach(community => {
      const communityRef = doc(collection(db, 'communities'))
      communityBatch.set(communityRef, community)
    })
    await communityBatch.commit()
    console.log(`✅ ${communities.length} comunidades creadas\n`)
    
    console.log('✅ ¡Datos cargados exitosamente!')
    console.log('\n📊 Resumen:')
    console.log(`   - ${users.length} usuarios`)
    console.log(`   - ${tweets.length} tweets`)
    console.log(`   - ${communities.length} comunidades`)
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

seedWithBatch()

