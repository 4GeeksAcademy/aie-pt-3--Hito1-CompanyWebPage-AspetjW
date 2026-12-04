"use client";

import { useEffect, useState } from "react";
import { SupplyOrder } from "@/types/inventory";
import { getOrders } from "@/lib/inventory";

export default function OrdersPage() {
  const [orders, setOrders] = useState<SupplyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<"all" | "inbound" | "outbound">("all");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const data = await getOrders();
        setOrders(data);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Error desconocido";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Filtrar órdenes
  const filteredOrders = orders.filter((order) => {
    if (filterType === "all") return true;
    return order.tipoOrden === filterType;
  });

  // Formato de fecha
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-healthcore-600"></div>
        <p className="text-gray-600 mt-4">Cargando órdenes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Historial de Órdenes</h1>
        <p className="text-gray-600 mt-1">
          Registro completo de recepciones y consumos de suministros
        </p>
      </div>

      {/* Alerta de error */}
      {error && (
        <div className="alert alert-error">
          <strong>Error al cargar órdenes:</strong> {error}
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow p-4 flex gap-4">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            value="all"
            checked={filterType === "all"}
            onChange={(e) => setFilterType(e.target.value as typeof filterType)}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-gray-700">Todas ({orders.length})</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            value="inbound"
            checked={filterType === "inbound"}
            onChange={(e) => setFilterType(e.target.value as typeof filterType)}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-gray-700">
            Recepciones ({orders.filter((o) => o.tipoOrden === "inbound").length})
          </span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            value="outbound"
            checked={filterType === "outbound"}
            onChange={(e) => setFilterType(e.target.value as typeof filterType)}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-gray-700">
            Consumos ({orders.filter((o) => o.tipoOrden === "outbound").length})
          </span>
        </label>
      </div>

      {/* Tabla de órdenes */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table>
          <thead>
            <tr className="bg-gray-50">
              <th>ID Orden</th>
              <th>Tipo</th>
              <th>Suministro</th>
              <th>Cantidad</th>
              <th>Fecha de Creación</th>
              <th>Usuario</th>
              <th>Notas</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-500">
                  No hay órdenes registradas para este filtro
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className="font-mono text-sm text-gray-900">{order.id}</td>
                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        order.tipoOrden === "inbound"
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {order.tipoOrden === "inbound" ? "📥 Recepción" : "📤 Consumo"}
                    </span>
                  </td>
                  <td className="font-medium text-gray-900">{order.nombreProducto}</td>
                  <td className="font-semibold text-gray-900">{order.cantidad}</td>
                  <td className="text-sm text-gray-600">{formatDate(order.fechaCreacion)}</td>
                  <td className="text-sm font-mono text-gray-600">{order.usuarioCreador}</td>
                  <td className="text-sm text-gray-600 max-w-xs truncate">
                    {order.notas || "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Información */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">ℹ️ Información</h3>
        <p className="text-blue-800 text-sm">
          Esta página es de solo lectura. No se pueden eliminar ni editar órdenes ya registradas.
          Para registrar una nueva orden, ve a la sección Recepción o Consumo.
        </p>
      </div>
    </div>
  );
}
