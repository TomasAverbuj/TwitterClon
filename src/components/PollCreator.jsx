import { useState } from 'react'
import { XMarkIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'

function PollCreator({ onPollCreate, onClose }) {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [duration, setDuration] = useState(1) // días
  const [error, setError] = useState('')

  const addOption = () => {
    if (options.length < 4) {
      setOptions([...options, ''])
    }
  }

  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  const updateOption = (index, value) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // Validaciones
    if (!question.trim()) {
      setError('La pregunta es requerida')
      return
    }

    if (question.length > 280) {
      setError('La pregunta no puede tener más de 280 caracteres')
      return
    }

    const validOptions = options.filter(opt => opt.trim())
    if (validOptions.length < 2) {
      setError('Necesitas al menos 2 opciones')
      return
    }

    if (validOptions.length > 4) {
      setError('Máximo 4 opciones permitidas')
      return
    }

    // Verificar que todas las opciones tengan texto
    if (validOptions.some(opt => opt.length > 25)) {
      setError('Cada opción no puede tener más de 25 caracteres')
      return
    }

    const poll = {
      question: question.trim(),
      options: validOptions,
      duration, // días
      expiresAt: new Date(Date.now() + duration * 24 * 60 * 60 * 1000),
      votes: validOptions.map(() => 0),
      voters: []
    }

    onPollCreate(poll)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-black rounded-2xl w-full max-w-md border border-gray-800 shadow-xl" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h3 className="text-lg font-bold">Crear encuesta</h3>
          <button
            onClick={onClose}
            className="hover:bg-gray-800 rounded-full p-1 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Question */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Pregunta
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="¿Qué opinas?"
              className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
              rows={2}
              maxLength={280}
            />
            <p className="text-xs text-gray-500 mt-1">{question.length}/280</p>
          </div>

          {/* Options */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Opciones ({options.filter(o => o.trim()).length}/4)
            </label>
            <div className="space-y-2">
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Opción ${index + 1}`}
                    className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500"
                    maxLength={25}
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="text-red-500 hover:text-red-400 p-2"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {options.length < 4 && (
              <button
                type="button"
                onClick={addOption}
                className="mt-2 flex items-center gap-2 text-blue-500 hover:text-blue-400 text-sm"
              >
                <PlusIcon className="w-4 h-4" />
                Agregar opción
              </button>
            )}
            <p className="text-xs text-gray-500 mt-1">Máximo 4 opciones, 25 caracteres cada una</p>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Duración (días)
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500"
            >
              <option value={1}>1 día</option>
              <option value={3}>3 días</option>
              <option value={7}>7 días</option>
            </select>
          </div>

          {/* Error */}
          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-full transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full transition-colors"
            >
              Crear encuesta
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PollCreator

