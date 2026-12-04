"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MedicalSupply, OutboundOrderCreate } from "@/types/inventory";
import { getProducts, createOutboundOrder } from "@/lib/inventory";

export default function OutboundOrderPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<MedicalSupply[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [currentStock, setCurrentStock] = useState<number>(0);
  const [stockWarning, setStockWarning] = useState<string | null>(null);

  // Formulario
  const [formData, setFormData] = useState({
    idProducto: searchParams.get("productId") || "",
    cantidad: "",
    notas: "",
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);

        // Si hay productId en params, pre-cargar su stock
        const preSelectedId = searchParams.get("productId");
        if (preSelectedId) {
          const product = data.find((p) => p.id === preSelectedId);
          if (product) {
            setCurrentStock(product.stockActual);
            setFormData((prev) => ({ ...prev, idProducto: preSelectedId }));
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar productos");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchParams]);

  const handleProductChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const productId = e.target.value;
    setFormData((prev) => ({ ...prev, idProducto: productId }));
    setStockWarning(null);

    // Encontrar y mostrar stock actual del producto seleccionado
    const product = products.find((p) => p.id === productId);
    if (product) {
      setCurrentStock(product.stockActual);
    } else {
      setCurrentStock(0);
    }
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, cantidad: value }));

    // Validar cantidad vs stock disponible
    if (value && parseInt(value, 10) > currentStock) {
      setStockWarning(
        `⚠️ Cantidad solicitada (${value}) supera stock disponible (${currentStock})`
      );
    } else {
      setStockWarning(null);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validación
    if (!formData.idProducto) {
      setError("Selecciona un suministro");
      return;
    }

    const cantidad = parseInt(formData.cantidad, 10);
    if (!formData.cantidad || cantidad <= 0) {
      setError("La cantidad debe ser mayor a 0");
      return;
    }

    if (cantidad > currentStock) {
      setError(
        `Stock insuficiente. Disponible: ${currentStock}, Solicitado: ${cantidad}`
      );
      return;
    }

    try {
      setSubmitting(true);
      const payload: OutboundOrderCreate = {
        idProducto: formData.idProducto,
        cantidad,
        notas: formData.notas || undefined,
      };

      const result = await createOutboundOrder(payload);
      setSuccess(
        `✓ Consumo registrado exitosamente. Orden: ${result.id}`
      );

      // Limpiar formulario
      setFormData({ idProducto: "", cantidad: "", notas: "" });
      setCurrentStock(0);

      // Redirigir a lista de órdenes en 2 segundos
      setTimeout(() => router.push("/inventory/orders"), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-healthcore-600"></div>
        <p className="text-gray-600 mt-4">Cargando formulario...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Registrar Consumo de Suministros
        </h1>
        <p className="text-gray-600 mt-1">
          Ingresa los datos del consumo o salida de suministros médicos
        </p>
      </div>

      {/* Alertas */}
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      {stockWarning && <div className="alert alert-warning">{stockWarning}</div>}

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* Selector de Producto */}
        <div>
          <label htmlFor="idProducto" className="block text-sm font-medium text-gray-900 mb-2">
            Suministro *
          </label>
          <select
            id="idProducto"
            value={formData.idProducto}
            onChange={handleProductChange}
            required
            className="border border-gray-300 rounded px-3 py-2 w-full"
          >
            <option value="">-- Selecciona un suministro --</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.nombre} (Disponible: {product.stockActual})
              </option>
            ))}
          </select>
        </div>

        {/* Stock Disponible (Solo lectura, actualizado reactivamente) */}
        {formData.idProducto && (
          <div className="bg-blue-50 border border-blue-200 rounded px-4 py-3">
            <p className="text-sm font-medium text-blue-900">
              📊 Stock Disponible Actual: <span className="text-lg font-bold">{currentStock}</span>
            </p>
            <p className="text-xs text-blue-800 mt-1">
              Este valor se actualiza automáticamente al seleccionar un suministro.
            </p>
          </div>
        )}

        {/* Cantidad */}
        <div>
          <label htmlFor="cantidad" className="block text-sm font-medium text-gray-900 mb-2">
            Cantidad a Consumir *
          </label>
          <input
            type="number"
            id="cantidad"
            value={formData.cantidad}
            onChange={handleQuantityChange}
            placeholder="5"
            min="1"
            required
            className="border border-gray-300 rounded px-3 py-2 w-full"
          />
          <p className="text-xs text-gray-500 mt-1">
            Ingresa la cantidad de unidades a consumir
          </p>
        </div>

        {/* Notas */}
        <div>
          <label htmlFor="notas" className="block text-sm font-medium text-gray-900 mb-2">
            Notas (Opcional)
          </label>
          <textarea
            id="notas"
            name="notas"
            value={formData.notas}
            onChange={handleChange}
            placeholder="Ej: Consumo en consultorio 3, procedimiento quirúrgico..."
            rows={3}
            className="border border-gray-300 rounded px-3 py-2 w-full"
          />
        </div>

        {/* Botones */}
        <div className="flex gap-3 justify-end">
          <a
            href="/inventory/products"
            className="btn-secondary px-6 py-2"
          >
            Cancelar
          </a>
          <button
            type="submit"
            disabled={submitting || !formData.idProducto}
            className="btn-primary text-white px-6 py-2 disabled:opacity-50"
          >
            {submitting ? "Registrando..." : "Registrar Consumo"}
          </button>
        </div>
      </form>
    </div>
  );
}
