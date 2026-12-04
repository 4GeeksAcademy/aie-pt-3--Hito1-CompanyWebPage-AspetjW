"use client";

import { useEffect, useState } from "react";
import { MedicalSupply } from "@/types/inventory";
import { getProducts } from "@/lib/inventory";

export default function ProductsPage() {
  const [products, setProducts] = useState<MedicalSupply[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        setProducts(data);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Error desconocido";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Indicador de stock: Rojo si stock < stockMinimo, Verde si saludable
  const getStockStatus = (actual: number, minimo: number) => {
    if (actual < minimo) return "low";
    if (actual < minimo * 1.5) return "warning";
    return "healthy";
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-healthcore-600"></div>
        <p className="text-gray-600 mt-4">Cargando suministros...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Inventario de Suministros</h1>
        <p className="text-gray-600 mt-1">
          Gestión de suministros médicos disponibles
        </p>
      </div>

      {/* Alerta de error */}
      {error && (
        <div className="alert alert-error">
          <strong>Error al cargar suministros:</strong> {error}
        </div>
      )}

      {/* Tabla de productos */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table>
          <thead>
            <tr className="bg-gray-50">
              <th>Nombre del Suministro</th>
              <th>Categoría</th>
              <th>Precio Unitario</th>
              <th>Unidad</th>
              <th>Stock Mínimo</th>
              <th>Stock Actual</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-gray-500">
                  No hay suministros registrados
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const status = getStockStatus(product.stockActual, product.stockMinimo);
                const statusLabel =
                  status === "low"
                    ? "Bajo"
                    : status === "warning"
                    ? "Aviso"
                    : "Saludable";
                const badgeClass =
                  status === "low" || status === "warning"
                    ? "badge-low-stock"
                    : "badge-healthy-stock";

                return (
                  <tr key={product.id}>
                    <td className="font-medium text-gray-900">{product.nombre}</td>
                    <td className="text-gray-600">{product.categoria}</td>
                    <td>${product.precioUnitario.toFixed(2)}</td>
                    <td>{product.unidadMedida}</td>
                    <td>{product.stockMinimo}</td>
                    <td className="font-semibold">{product.stockActual}</td>
                    <td>
                      <span className={badgeClass}>{statusLabel}</span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <a
                          href={`/inventory/orders/inbound?productId=${product.id}`}
                          className="text-xs btn-primary text-white px-3 py-1"
                        >
                          Recibir
                        </a>
                        <a
                          href={`/inventory/orders/outbound?productId=${product.id}`}
                          className="text-xs btn-secondary px-3 py-1"
                        >
                          Consumir
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Información de umbrales */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Criterios de Alerta de Stock</h3>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>
            <span className="inline-block w-3 h-3 bg-red-500 rounded-full mr-2"></span>
            <strong>Bajo:</strong> Stock actual &lt; Stock mínimo
          </li>
          <li>
            <span className="inline-block w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
            <strong>Aviso:</strong> Stock actual &lt; (Stock mínimo × 1.5)
          </li>
          <li>
            <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-2"></span>
            <strong>Saludable:</strong> Stock actual ≥ (Stock mínimo × 1.5)
          </li>
        </ul>
      </div>
    </div>
  );
}
