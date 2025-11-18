import { useState } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import CreateTweet from './CreateTweet'

function CreateTweetModal({ isOpen, onClose, parentId = null, placeholder = "¿Qué está pasando?" }) {
  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-black rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-black border-b border-gray-800 p-4 flex items-center justify-between z-10">
          <button
            onClick={onClose}
            className="hover:bg-gray-900 rounded-full p-2 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div>
          <CreateTweet 
            parentId={parentId} 
            placeholder={placeholder}
            onSuccess={onClose}
          />
        </div>
      </div>
    </div>
  )
}

export default CreateTweetModal

