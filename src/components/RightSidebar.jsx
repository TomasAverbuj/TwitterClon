import Trends from './Trends'

function RightSidebar() {
  return (
    <aside className="w-80 p-4 hidden lg:block">
      <div className="sticky top-4">
        {/* Buscar */}
        <div className="bg-gray-900 rounded-full p-3 mb-4">
          <input
            type="text"
            placeholder="Buscar en Twitter"
            className="bg-transparent w-full outline-none text-white placeholder-gray-500"
          />
        </div>

        {/* Tendencias */}
        <Trends />

        {/* A quién seguir */}
        <div className="bg-gray-900 rounded-2xl p-4">
          <h2 className="text-xl font-bold mb-4">A quién seguir</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between hover:bg-gray-800 p-3 rounded-lg cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-700 rounded-full"></div>
                <div>
                  <p className="font-semibold">Usuario 1</p>
                  <p className="text-sm text-gray-500">@usuario1</p>
                </div>
              </div>
              <button className="bg-white text-black px-4 py-2 rounded-full font-bold hover:bg-gray-200">
                Seguir
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default RightSidebar



