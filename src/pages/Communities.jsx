import { useState, useEffect } from 'react'
import { collection, query, onSnapshot, addDoc, doc, getDoc, updateDoc, arrayUnion, arrayRemove, getDocs, where } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { UserGroupIcon, PlusIcon } from '@heroicons/react/24/outline'

function Communities() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [communities, setCommunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [communityName, setCommunityName] = useState('')
  const [communityDescription, setCommunityDescription] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (!currentUser) return

    // Cargar todas las comunidades
    const communitiesQuery = query(collection(db, 'communities'))

    const unsubscribe = onSnapshot(communitiesQuery, async (snapshot) => {
      const communitiesData = []
      
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data()
        const isMember = data.members?.includes(currentUser.uid) || false
        
        communitiesData.push({
          id: docSnap.id,
          ...data,
          isMember,
          membersCount: data.members?.length || 0
        })
      }

      // Ordenar por fecha de creación
      communitiesData.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0
        const bTime = b.createdAt?.seconds || 0
        return bTime - aTime
      })

      setCommunities(communitiesData)
      setLoading(false)
    }, (error) => {
      console.error('Error al cargar comunidades:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [currentUser])

  const handleCreateCommunity = async (e) => {
    e.preventDefault()
    if (!communityName.trim() || !currentUser) return

    setCreating(true)
    try {
      await addDoc(collection(db, 'communities'), {
        name: communityName.trim(),
        description: communityDescription.trim() || null,
        creatorId: currentUser.uid,
        creatorName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Usuario',
        members: [currentUser.uid],
        membersCount: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      })

      setCommunityName('')
      setCommunityDescription('')
      setShowCreateModal(false)
    } catch (error) {
      console.error('Error al crear comunidad:', error)
      alert('Error al crear la comunidad. Intenta nuevamente.')
    } finally {
      setCreating(false)
    }
  }

  const handleJoinCommunity = async (communityId) => {
    if (!currentUser) return

    try {
      const communityRef = doc(db, 'communities', communityId)
      const communityDoc = await getDoc(communityRef)
      
      if (communityDoc.exists()) {
        const data = communityDoc.data()
        const isMember = data.members?.includes(currentUser.uid)

        if (isMember) {
          // Salir de la comunidad
          await updateDoc(communityRef, {
            members: arrayRemove(currentUser.uid),
            membersCount: (data.membersCount || 1) - 1
          })
        } else {
          // Unirse a la comunidad
          await updateDoc(communityRef, {
            members: arrayUnion(currentUser.uid),
            membersCount: (data.membersCount || 0) + 1
          })
        }
      }
    } catch (error) {
      console.error('Error al unirse/salir de la comunidad:', error)
      alert('Error al actualizar la membresía. Intenta nuevamente.')
    }
  }

  return (
    <div>
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Comunidades</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full transition-colors flex items-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            Crear
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500">Cargando comunidades...</div>
      ) : communities.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <UserGroupIcon className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <p className="text-xl mb-2">No hay comunidades aún</p>
          <p className="text-sm mb-4">Crea la primera comunidad para conectar con otros usuarios</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full transition-colors"
          >
            Crear comunidad
          </button>
        </div>
      ) : (
        <div className="p-4 space-y-4">
          {communities.map(community => (
            <div
              key={community.id}
              className="border border-gray-800 rounded-lg p-4 hover:bg-gray-900 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold mb-1">{community.name}</h3>
                  {community.description && (
                    <p className="text-gray-400 text-sm mb-3">{community.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{community.membersCount || 0} miembros</span>
                    <span>Creada por {community.creatorName}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleJoinCommunity(community.id)}
                  className={`px-4 py-2 rounded-full font-semibold transition-colors ${
                    community.isMember
                      ? 'bg-white text-black hover:bg-gray-200'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {community.isMember ? 'Salir' : 'Unirse'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal para crear comunidad */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-black border border-gray-800 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Crear nueva comunidad</h3>
            <form onSubmit={handleCreateCommunity}>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">Nombre de la comunidad</label>
                <input
                  type="text"
                  value={communityName}
                  onChange={(e) => setCommunityName(e.target.value)}
                  placeholder="Ej: Desarrolladores React"
                  className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                  required
                  maxLength={50}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">Descripción (opcional)</label>
                <textarea
                  value={communityDescription}
                  onChange={(e) => setCommunityDescription(e.target.value)}
                  placeholder="Describe tu comunidad..."
                  className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500 resize-none"
                  rows={3}
                  maxLength={200}
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false)
                    setCommunityName('')
                    setCommunityDescription('')
                  }}
                  className="flex-1 px-4 py-2 border border-gray-800 rounded-full font-semibold hover:bg-gray-900 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!communityName.trim() || creating}
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full font-semibold transition-colors"
                >
                  {creating ? 'Creando...' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Communities

