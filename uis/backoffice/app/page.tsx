export default function Home() {
  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Bienvenido al Backoffice de HealthCore
        </h1>
        <p className="text-lg text-gray-600">
          Sistema de gestión de inventario de suministros médicos
        </p>
      </div>

      {/* Grid de acciones */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Tarjeta: Suministros */}
        <a
          href="/inventory/products"
          className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition border border-gray-200"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">📦</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Suministros
              </h2>
              <p className="text-sm text-gray-600">
                Ver stock disponible
              </p>
            </div>
          </div>
        </a>

        {/* Tarjeta: Recepción de Suministros */}
        <a
          href="/inventory/orders/inbound"
          className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition border border-gray-200"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">📥</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Recepción
              </h2>
              <p className="text-sm text-gray-600">
                Registrar entrega de suministros
              </p>
            </div>
          </div>
        </a>

        {/* Tarjeta: Consumo de Suministros */}
        <a
          href="/inventory/orders/outbound"
          className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition border border-gray-200"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">📤</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Consumo
              </h2>
              <p className="text-sm text-gray-600">
                Registrar salida de suministros
              </p>
            </div>
          </div>
        </a>

        {/* Tarjeta: Historial */}
        <a
          href="/inventory/orders"
          className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition border border-gray-200"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">📋</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Historial
              </h2>
              <p className="text-sm text-gray-600">
                Ver todas las órdenes
              </p>
            </div>
          </div>
        </a>
      </div>

      {/* Información */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-2">ℹ️ Información</h3>
        <p className="text-blue-800 text-sm">
          Esta interfaz requiere autenticación. Asegúrate de que el backend en{" "}
          <code className="bg-blue-100 px-2 py-1 rounded">http://localhost:8000</code> está ejecutándose.
        </p>
      </div>
    </div>
  );
}
