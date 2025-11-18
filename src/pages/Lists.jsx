import { useState, useEffect } from 'react'
import { collection, query, where, onSnapshot, addDoc, doc, getDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../contexts/AuthContext'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'

function Lists() {
  const { currentUser } = useAuth()
  const [lists, setLists] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [listName, setListName] = useState('')
  const [listDescription, setListDescription] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (!currentUser) return

    // Cargar listas del usuario
    const listsQuery = query(
      collection(db, 'lists'),
      where('creatorId', '==', currentUser.uid)
    )

    const unsubscribe = onSnapshot(listsQuery, (snapshot) => {
      const listsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        membersCount: doc.data().members?.length || 0
      }))

      // Ordenar por fecha de creación
      listsData.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0
        const bTime = b.createdAt?.seconds || 0
        return bTime - aTime
      })

      setLists(listsData)
      setLoading(false)
    }, (error) => {
      console.error('Error al cargar listas:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [currentUser])

  const handleCreateList = async (e) => {
    e.preventDefault()
    if (!listName.trim() || !currentUser) return

    setCreating(true)
    try {
      await addDoc(collection(db, 'lists'), {
        name: listName.trim(),
        description: listDescription.trim() || null,
        creatorId: currentUser.uid,
        creatorName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Usuario',
        members: [],
        membersCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      })

      setListName('')
      setListDescription('')
      setShowCreateModal(false)
    } catch (error) {
      console.error('Error al crear lista:', error)
      alert('Error al crear la lista. Intenta nuevamente.')
    } finally {
      setCreating(false)
    }
  }

  const handleDeleteList = async (listId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta lista?')) return

    try {
      await deleteDoc(doc(db, 'lists', listId))
    } catch (error) {
      console.error('Error al eliminar lista:', error)
      alert('Error al eliminar la lista. Intenta nuevamente.')
    }
  }

  return (
    <div>
      <div className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-gray-800 p-4 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Listas</h2>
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
        <div className="p-8 text-center text-gray-500">Cargando listas...</div>
      ) : lists.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <p className="text-xl mb-2">No tienes listas aún</p>
          <p className="text-sm mb-4">Crea una lista para organizar usuarios que sigues</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full transition-colors"
          >
            Crear lista
          </button>
        </div>
      ) : (
        <div className="p-4 space-y-4">
          {lists.map(list => (
            <div
              key={list.id}
              className="border border-gray-800 rounded-lg p-4 hover:bg-gray-900 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold mb-1">{list.name}</h3>
                  {list.description && (
                    <p className="text-gray-400 text-sm mb-3">{list.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{list.membersCount || 0} miembros</span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteList(list.id)}
                  className="text-red-500 hover:text-red-600 p-2 rounded-full hover:bg-red-500/10 transition-colors"
                  title="Eliminar lista"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal para crear lista */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-black border border-gray-800 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Crear nueva lista</h3>
            <form onSubmit={handleCreateList}>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">Nombre de la lista</label>
                <input
                  type="text"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  placeholder="Ej: Desarrolladores"
                  className="w-full bg-black border border-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                  required
                  maxLength={50}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">Descripción (opcional)</label>
                <textarea
                  value={listDescription}
                  onChange={(e) => setListDescription(e.target.value)}
                  placeholder="Describe tu lista..."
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
                    setListName('')
                    setListDescription('')
                  }}
                  className="flex-1 px-4 py-2 border border-gray-800 rounded-full font-semibold hover:bg-gray-900 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!listName.trim() || creating}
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

export default Lists

