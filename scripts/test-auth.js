/**
 * Script de prueba para verificar autenticación
 */

import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth'
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore'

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
const auth = getAuth(app)
const db = getFirestore(app)

async function testAuth() {
  console.log('🔐 Probando autenticación...\n')
  
  try {
    // Intentar autenticarse
    const userCredential = await signInAnonymously(auth)
    console.log('✅ Autenticación exitosa')
    console.log(`   UID: ${userCredential.user.uid}`)
    console.log(`   Es anónimo: ${userCredential.user.isAnonymous}\n`)
    
    // Intentar escribir un documento de prueba
    console.log('📝 Intentando escribir documento de prueba...')
    const testRef = doc(db, 'test', 'test-doc')
    await setDoc(testRef, {
      test: true,
      timestamp: new Date()
    })
    console.log('✅ Escritura exitosa\n')
    
    // Intentar leer
    console.log('📖 Intentando leer documento...')
    const testSnap = await getDoc(testRef)
    if (testSnap.exists()) {
      console.log('✅ Lectura exitosa')
      console.log(`   Datos: ${JSON.stringify(testSnap.data())}\n`)
    }
    
    // Intentar escribir en users
    console.log('👤 Intentando escribir en users...')
    const userRef = doc(db, 'users', 'test-user')
    try {
      await setDoc(userRef, {
        email: 'test@example.com',
        username: 'testuser',
        displayName: 'Test User',
        createdAt: new Date()
      })
      console.log('✅ Escritura en users exitosa\n')
    } catch (error) {
      console.error('❌ Error al escribir en users:', error.message)
      console.error('   Código:', error.code)
    }
    
    console.log('✅ Todas las pruebas completadas')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error.message)
    console.error('   Código:', error.code)
    if (error.code === 'auth/operation-not-allowed') {
      console.error('\n💡 La autenticación anónima no está habilitada')
      console.error('   Ve a Firebase Console > Authentication > Sign-in method')
      console.error('   Y habilita "Anonymous"')
    }
    process.exit(1)
  }
}

testAuth()

