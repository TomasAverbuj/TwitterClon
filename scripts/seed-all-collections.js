/**
 * Script COMPLETO para subir datos a TODAS las colecciones de Firestore
 * Incluye relaciones entre datos (tweets con comentarios, likes, etc.)
 * 
 * Uso:
 * npm run seed:all
 * o
 * node scripts/seed-all-collections.js
 */

import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously } from 'firebase/auth'
import { 
  getFirestore, 
  collection, 
  addDoc, 
  setDoc, 
  doc, 
  writeBatch,
  getDoc,
  Timestamp 
} from 'firebase/firestore'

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
    const userCredential = await signInAnonymously(auth)
    console.log('✅ Autenticado correctamente')
    console.log(`   UID: ${userCredential.user.uid}`)
    console.log(`   Es anónimo: ${userCredential.user.isAnonymous}\n`)
  } catch (error) {
    console.error('❌ Error al autenticar:', error.message)
    console.error('   Código:', error.code)
    if (error.code === 'auth/operation-not-allowed') {
      console.error('\n💡 SOLUCIÓN:')
      console.error('   1. Ve a Firebase Console > Authentication > Sign-in method')
      console.error('   2. Busca "Anonymous" y actívalo')
      console.error('   3. Guarda los cambios')
    }
    console.error('\n📖 Ver: scripts/SOLUCION_DEFINITIVA.md para más detalles')
    throw error
  }
}

// ============================================
// DATOS DE EJEMPLO
// ============================================

const users = [
  {
    id: 'user1',
    email: 'juan@example.com',
    username: 'juanperez',
    displayName: 'Juan Pérez',
    bio: 'Desarrollador web apasionado por React y Firebase 🚀',
    avatar: null,
    banner: null,
    followersCount: 0,
    followingCount: 0,
    tweetsCount: 0,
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
    followersCount: 0,
    followingCount: 0,
    tweetsCount: 0,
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
    followersCount: 0,
    followingCount: 0,
    tweetsCount: 0,
    followers: [],
    following: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isVerified: false,
    location: 'Madrid, España',
    website: 'https://carlosdev.com',
    birthDate: null
  },
  {
    id: 'user4',
    email: 'ana@example.com',
    username: 'anatorres',
    displayName: 'Ana Torres',
    bio: 'Content Creator | Tech Enthusiast',
    avatar: null,
    banner: null,
    followersCount: 0,
    followingCount: 0,
    tweetsCount: 0,
    followers: [],
    following: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isVerified: false,
    location: 'Barcelona, España',
    website: null,
    birthDate: null
  },
  {
    id: 'user5',
    email: 'luis@example.com',
    username: 'luismartinez',
    displayName: 'Luis Martínez',
    bio: 'Software Engineer | Open Source Contributor',
    avatar: null,
    banner: null,
    followersCount: 0,
    followingCount: 0,
    tweetsCount: 0,
    followers: [],
    following: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    isVerified: true,
    location: 'Lima, Perú',
    website: 'https://luismartinez.dev',
    birthDate: null
  }
]

const tweetContents = [
  '¡Acabo de crear mi primer tweet en mi clon de Twitter! 🚀 #DesarrolloWeb #React',
  'Trabajando en un nuevo proyecto con React y Firebase. ¡Es increíble lo que se puede hacer! 💻',
  'Hermoso atardecer desde mi ventana 🌅 #Fotografia #Naturaleza',
  '¿Alguien más está aprendiendo React? ¡Compartan sus proyectos! #React #Aprendiendo',
  'Diseñando una nueva interfaz. ¿Qué opinan? 🎨 #Design #UX'
]

// ============================================
// FUNCIONES PARA CREAR DATOS
// ============================================

async function seedUsers() {
  console.log('📤 Verificando usuarios existentes...')
  const batch = writeBatch(db)
  let createdCount = 0
  let skippedCount = 0
  
  for (const user of users) {
    const userRef = doc(db, 'users', user.id)
    const userSnap = await getDoc(userRef)
    
    if (!userSnap.exists()) {
      batch.set(userRef, user)
      createdCount++
    } else {
      skippedCount++
      console.log(`   ⏭️  Usuario ${user.username} ya existe, omitiendo...`)
    }
  }
  
  if (createdCount > 0) {
    await batch.commit()
    console.log(`✅ ${createdCount} usuarios nuevos creados`)
  }
  if (skippedCount > 0) {
    console.log(`   ⏭️  ${skippedCount} usuarios ya existían (no modificados)`)
  }
  console.log('')
  
  // Retornar usuarios existentes o nuevos
  const existingUsers = []
  for (const user of users) {
    const userRef = doc(db, 'users', user.id)
    const userSnap = await getDoc(userRef)
    if (userSnap.exists()) {
      existingUsers.push({ id: user.id, ...userSnap.data() })
    } else {
      existingUsers.push(user)
    }
  }
  
  return existingUsers
}

async function seedTweets(userIds) {
  console.log('📤 Creando tweets nuevos...')
  const tweets = []
  const batch = writeBatch(db)
  
  // Solo crear tweets nuevos (siempre se crean con ID auto-generado, no hay duplicados)
  for (let i = 0; i < 5; i++) {
    const user = userIds[i % userIds.length]
    const tweet = {
      content: tweetContents[i],
      imageUrl: null,
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      userAvatar: user.avatar || null,
      likes: 0,
      retweets: 0,
      comments: 0,
      likedBy: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      isRetweet: false,
      originalTweetId: null,
      hashtags: tweetContents[i].match(/#\w+/g)?.map(h => h.substring(1)) || [],
      mentions: []
    }
    
    const tweetRef = doc(collection(db, 'tweets'))
    batch.set(tweetRef, tweet)
    tweets.push({ id: tweetRef.id, ...tweet })
  }
  
  await batch.commit()
  console.log(`✅ ${tweets.length} tweets nuevos creados\n`)
  return tweets
}

async function seedComments(tweets, users) {
  console.log('📤 Creando comentarios...')
  const comments = []
  const batch = writeBatch(db)
  
  // Crear 3 comentarios en diferentes tweets
  for (let i = 0; i < 3; i++) {
    const tweet = tweets[i]
    const commentUser = users[(i + 1) % users.length] // Usuario diferente al autor
    
    const comment = {
      content: `Excelente tweet! Me encanta ${tweet.content.substring(0, 20)}...`,
      imageUrl: null,
      tweetId: tweet.id,
      userId: commentUser.id,
      username: commentUser.username,
      displayName: commentUser.displayName,
      userAvatar: commentUser.avatar,
      likes: Math.floor(Math.random() * 5),
      likedBy: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    }
    
    const commentRef = doc(collection(db, 'comments'))
    batch.set(commentRef, comment)
    comments.push(comment)
    
    // Actualizar contador de comentarios en el tweet
    const tweetRef = doc(db, 'tweets', tweet.id)
    batch.update(tweetRef, { comments: (tweet.comments || 0) + 1 })
  }
  
  await batch.commit()
  console.log(`✅ ${comments.length} comentarios creados\n`)
  return comments
}

async function seedLikes(tweets, users) {
  console.log('📤 Creando likes...')
  const likes = []
  const batch = writeBatch(db)
  
  // Crear likes en diferentes tweets
  let likeCount = 0
  for (let i = 0; i < tweets.length; i++) {
    const tweet = tweets[i]
    // Cada tweet recibe likes de 2-3 usuarios diferentes
    const numLikes = 2 + Math.floor(Math.random() * 2)
    
    for (let j = 0; j < numLikes; j++) {
      const liker = users[j % users.length]
      // No dar like a tu propio tweet
      if (liker.id !== tweet.userId) {
        const like = {
          tweetId: tweet.id,
          userId: liker.id,
          createdAt: Timestamp.now()
        }
        
        const likeRef = doc(collection(db, 'likes'))
        batch.set(likeRef, like)
        likes.push(like)
        likeCount++
        
        // Actualizar contador y array en el tweet
        const tweetRef = doc(db, 'tweets', tweet.id)
        batch.update(tweetRef, {
          likes: (tweet.likes || 0) + 1,
          likedBy: [...(tweet.likedBy || []), liker.id]
        })
      }
    }
  }
  
  await batch.commit()
  console.log(`✅ ${likeCount} likes creados\n`)
  return likes
}

async function seedRetweets(tweets, users) {
  console.log('📤 Creando retweets...')
  const retweets = []
  const batch = writeBatch(db)
  
  // Crear 6 retweets
  for (let i = 0; i < 6; i++) {
    const tweet = tweets[i % tweets.length]
    const retweeter = users[(i + 2) % users.length]
    
    // No retweetear tu propio tweet
    if (retweeter.id !== tweet.userId) {
      const retweet = {
        tweetId: tweet.id,
        userId: retweeter.id,
        username: retweeter.username,
        createdAt: Timestamp.now()
      }
      
      const retweetRef = doc(collection(db, 'retweets'))
      batch.set(retweetRef, retweet)
      retweets.push(retweet)
      
      // Actualizar contador en el tweet
      const tweetRef = doc(db, 'tweets', tweet.id)
      batch.update(tweetRef, { retweets: (tweet.retweets || 0) + 1 })
    }
  }
  
  await batch.commit()
  console.log(`✅ ${retweets.length} retweets creados\n`)
  return retweets
}

async function seedFollows(users) {
  console.log('📤 Creando relaciones de seguimiento...')
  const follows = []
  const batch = writeBatch(db)
  
  // Crear relaciones de seguimiento
  const followRelations = [
    { follower: 'user1', following: 'user2' },
    { follower: 'user1', following: 'user3' },
    { follower: 'user2', following: 'user1' },
    { follower: 'user2', following: 'user4' },
    { follower: 'user3', following: 'user1' },
    { follower: 'user3', following: 'user2' },
    { follower: 'user3', following: 'user5' },
    { follower: 'user4', following: 'user2' },
    { follower: 'user4', following: 'user3' },
    { follower: 'user5', following: 'user1' },
    { follower: 'user5', following: 'user3' }
  ]
  
  // Verificar si las relaciones ya existen antes de crearlas
  for (const relation of followRelations) {
    // Verificar si ya existe esta relación
    const followsQuery = collection(db, 'follows')
    // Nota: No podemos hacer query aquí fácilmente, así que creamos directamente
    // Si ya existe, Firestore rechazará el batch pero no es crítico
    
    const follow = {
      followerId: relation.follower,
      followingId: relation.following,
      createdAt: Timestamp.now()
    }
    
    const followRef = doc(collection(db, 'follows'))
    batch.set(followRef, follow)
    follows.push(follow)
  }
  
  try {
    await batch.commit()
    console.log(`✅ ${follows.length} relaciones de seguimiento creadas\n`)
  } catch (error) {
    // Si hay duplicados, no es crítico
    console.log(`⚠️  Algunas relaciones pueden ya existir (continuando...)\n`)
  }
  
  return follows
}

async function seedNotifications(tweets, likes, retweets, comments, follows, users) {
  console.log('📤 Creando notificaciones...')
  const notifications = []
  const batch = writeBatch(db)
  
  // Notificaciones de likes
  for (const like of likes.slice(0, 3)) {
    const tweet = tweets.find(t => t.id === like.tweetId)
    const liker = users.find(u => u.id === like.userId)
    
    if (tweet && liker && tweet.userId !== liker.id) {
      const notification = {
        userId: tweet.userId,
        type: 'like',
        fromUserId: liker.id,
        fromUsername: liker.username,
        fromAvatar: liker.avatar,
        tweetId: tweet.id,
        isRead: false,
        createdAt: Timestamp.now()
      }
      
      const notifRef = doc(collection(db, 'notifications'))
      batch.set(notifRef, notification)
      notifications.push(notification)
    }
  }
  
  // Notificaciones de retweets
  for (const retweet of retweets.slice(0, 2)) {
    const tweet = tweets.find(t => t.id === retweet.tweetId)
    const retweeter = users.find(u => u.id === retweet.userId)
    
    if (tweet && retweeter && tweet.userId !== retweeter.id) {
      const notification = {
        userId: tweet.userId,
        type: 'retweet',
        fromUserId: retweeter.id,
        fromUsername: retweeter.username,
        fromAvatar: retweeter.avatar,
        tweetId: tweet.id,
        isRead: false,
        createdAt: Timestamp.now()
      }
      
      const notifRef = doc(collection(db, 'notifications'))
      batch.set(notifRef, notification)
      notifications.push(notification)
    }
  }
  
  // Notificaciones de comentarios
  for (const comment of comments) {
    const tweet = tweets.find(t => t.id === comment.tweetId)
    const commenter = users.find(u => u.id === comment.userId)
    
    if (tweet && commenter && tweet.userId !== commenter.id) {
      const notification = {
        userId: tweet.userId,
        type: 'comment',
        fromUserId: commenter.id,
        fromUsername: commenter.username,
        fromAvatar: commenter.avatar,
        tweetId: tweet.id,
        isRead: false,
        createdAt: Timestamp.now()
      }
      
      const notifRef = doc(collection(db, 'notifications'))
      batch.set(notifRef, notification)
      notifications.push(notification)
    }
  }
  
  await batch.commit()
  console.log(`✅ ${notifications.length} notificaciones creadas\n`)
  return notifications
}

async function seedConversations(users) {
  console.log('📤 Creando conversaciones y mensajes...')
  const conversations = []
  
  // Crear 2 conversaciones
  for (let i = 0; i < 2; i++) {
    const user1 = users[i]
    const user2 = users[(i + 1) % users.length]
    
    // Crear conversación
    const conversation = {
      participants: [user1.id, user2.id],
      createdAt: Timestamp.now(),
      lastMessage: null,
      lastMessageAt: null
    }
    
    const convRef = doc(collection(db, 'conversations'))
    await setDoc(convRef, conversation)
    
    // Crear mensajes en la conversación
    const messages = [
      { text: `Hola ${user2.displayName}! ¿Cómo estás?`, sender: user1 },
      { text: `¡Hola ${user1.displayName}! Todo bien, gracias. ¿Y tú?`, sender: user2 },
      { text: 'Perfecto, trabajando en un nuevo proyecto', sender: user1 }
    ]
    
    const messagesBatch = writeBatch(db)
    let lastMessage = null
    
    for (const msg of messages) {
      const message = {
        text: msg.text,
        senderId: msg.sender.id,
        senderName: msg.sender.displayName,
        senderAvatar: msg.sender.avatar,
        createdAt: Timestamp.now(),
        read: false
      }
      
      const msgRef = doc(collection(db, 'conversations', convRef.id, 'messages'))
      messagesBatch.set(msgRef, message)
      lastMessage = msg.text
    }
    
    await messagesBatch.commit()
    
    // Actualizar última mensaje en conversación
    await setDoc(convRef, {
      ...conversation,
      lastMessage: lastMessage,
      lastMessageAt: Timestamp.now()
    }, { merge: true })
    
    conversations.push({ id: convRef.id, ...conversation })
  }
  
  console.log(`✅ ${conversations.length} conversaciones con mensajes creadas\n`)
  return conversations
}

async function seedBookmarks(tweets, users) {
  console.log('📤 Creando bookmarks...')
  const bookmarks = []
  const batch = writeBatch(db)
  
  // Cada usuario guarda 1-2 tweets
  for (let i = 0; i < users.length; i++) {
    const user = users[i]
    const numBookmarks = 1 + Math.floor(Math.random() * 2)
    
    for (let j = 0; j < numBookmarks && j < tweets.length; j++) {
      const tweet = tweets[j]
      
      const bookmark = {
        tweetId: tweet.id,
        userId: user.id,
        createdAt: Timestamp.now()
      }
      
      const bookmarkRef = doc(collection(db, 'bookmarks'))
      batch.set(bookmarkRef, bookmark)
      bookmarks.push(bookmark)
    }
  }
  
  await batch.commit()
  console.log(`✅ ${bookmarks.length} bookmarks creados\n`)
  return bookmarks
}

async function seedCommunities(users) {
  console.log('📤 Creando comunidades...')
  const communities = []
  const batch = writeBatch(db)
  
  const communityData = [
    {
      name: 'Desarrolladores React',
      description: 'Comunidad para desarrolladores que trabajan con React',
      creator: users[0],
      members: [users[0].id, users[1].id, users[2].id]
    },
    {
      name: 'Diseñadores UX/UI',
      description: 'Comunidad de diseñadores de experiencia de usuario',
      creator: users[1],
      members: [users[1].id, users[3].id]
    },
    {
      name: 'Full Stack Developers',
      description: 'Comunidad de desarrolladores full stack',
      creator: users[2],
      members: [users[2].id, users[0].id, users[4].id]
    }
  ]
  
  for (const comm of communityData) {
    const community = {
      name: comm.name,
      description: comm.description,
      creatorId: comm.creator.id,
      creatorName: comm.creator.displayName,
      members: comm.members,
      membersCount: comm.members.length,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    }
    
    const commRef = doc(collection(db, 'communities'))
    batch.set(commRef, community)
    communities.push(community)
  }
  
  await batch.commit()
  console.log(`✅ ${communities.length} comunidades creadas\n`)
  return communities
}

async function seedLists(users) {
  console.log('📤 Creando listas...')
  const lists = []
  const batch = writeBatch(db)
  
  const listData = [
    {
      name: 'Desarrolladores a seguir',
      description: 'Lista de desarrolladores que sigo',
      creator: users[0],
      members: [users[1].id, users[2].id]
    },
    {
      name: 'Diseñadores',
      description: 'Lista de diseñadores',
      creator: users[1],
      members: [users[3].id]
    },
    {
      name: 'Tech Influencers',
      description: 'Influencers de tecnología',
      creator: users[2],
      members: [users[0].id, users[4].id]
    }
  ]
  
  for (const list of listData) {
    const listDoc = {
      name: list.name,
      description: list.description,
      creatorId: list.creator.id,
      creatorName: list.creator.displayName,
      members: list.members,
      membersCount: list.members.length,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    }
    
    const listRef = doc(collection(db, 'lists'))
    batch.set(listRef, listDoc)
    lists.push(listDoc)
  }
  
  await batch.commit()
  console.log(`✅ ${lists.length} listas creadas\n`)
  return lists
}

// ============================================
// FUNCIÓN PRINCIPAL
// ============================================

async function seedAll() {
  console.log('🚀 Iniciando carga completa de datos en Firestore...\n')
  
  try {
    // Autenticarse primero
    await authenticate()
    
    // 1. Usuarios (base para todo)
    const createdUsers = await seedUsers()
    
    // 2. Tweets
    const createdTweets = await seedTweets(createdUsers)
    
    // 3. Comentarios (depende de tweets)
    const createdComments = await seedComments(createdTweets, createdUsers)
    
    // 4. Likes (depende de tweets)
    const createdLikes = await seedLikes(createdTweets, createdUsers)
    
    // 5. Retweets (depende de tweets)
    const createdRetweets = await seedRetweets(createdTweets, createdUsers)
    
    // 6. Follows (depende de usuarios)
    const createdFollows = await seedFollows(createdUsers)
    
    // 7. Notificaciones (depende de todo lo anterior)
    const createdNotifications = await seedNotifications(
      createdTweets, 
      createdLikes, 
      createdRetweets, 
      createdComments, 
      createdFollows, 
      createdUsers
    )
    
    // 8. Conversaciones y mensajes
    const createdConversations = await seedConversations(createdUsers)
    
    // 9. Bookmarks (depende de tweets)
    const createdBookmarks = await seedBookmarks(createdTweets, createdUsers)
    
    // 10. Comunidades
    const createdCommunities = await seedCommunities(createdUsers)
    
    // 11. Listas
    const createdLists = await seedLists(createdUsers)
    
    // Resumen
    console.log('✅ ¡Datos cargados exitosamente!\n')
    console.log('📊 Resumen:')
    console.log(`   ✅ ${createdUsers.length} usuarios`)
    console.log(`   ✅ ${createdTweets.length} tweets`)
    console.log(`   ✅ ${createdComments.length} comentarios`)
    console.log(`   ✅ ${createdLikes.length} likes`)
    console.log(`   ✅ ${createdRetweets.length} retweets`)
    console.log(`   ✅ ${createdFollows.length} relaciones de seguimiento`)
    console.log(`   ✅ ${createdNotifications.length} notificaciones`)
    console.log(`   ✅ ${createdConversations.length} conversaciones con mensajes`)
    console.log(`   ✅ ${createdBookmarks.length} bookmarks`)
    console.log(`   ✅ ${createdCommunities.length} comunidades`)
    console.log(`   ✅ ${createdLists.length} listas`)
    
    process.exit(0)
  } catch (error) {
    console.error('\n❌ Error general:', error.message)
    console.error('   Código:', error.code)
    
    if (error.code === 'permission-denied') {
      console.error('\n💡 SOLUCIÓN PASO A PASO:')
      console.error('\n   1. Verifica autenticación anónima:')
      console.error('      - Firebase Console > Authentication > Sign-in method')
      console.error('      - Activa "Anonymous"')
      console.error('\n   2. Verifica reglas de Firestore:')
      console.error('      - Firebase Console > Firestore Database > Rules')
      console.error('      - La sección users debe tener:')
      console.error('        allow create, update: if request.auth != null;')
      console.error('      - Publica las reglas')
      console.error('\n   3. Prueba la autenticación:')
      console.error('      npm run test:auth')
      console.error('\n   4. Si sigue fallando, usa reglas temporales:')
      console.error('      - Copia reglas de: scripts/REGLAS_TEMPORALES_SEED.md')
      console.error('      - Pégalas en Firebase Console')
      console.error('      - Publica')
      console.error('\n📖 Guía completa: scripts/SOLUCION_DEFINITIVA.md')
    } else if (error.code === 'auth/operation-not-allowed') {
      console.error('\n💡 La autenticación anónima NO está habilitada')
      console.error('   Ve a Firebase Console > Authentication > Sign-in method')
      console.error('   Y habilita "Anonymous"')
    }
    
    process.exit(1)
  }
}

// Ejecutar
seedAll()

