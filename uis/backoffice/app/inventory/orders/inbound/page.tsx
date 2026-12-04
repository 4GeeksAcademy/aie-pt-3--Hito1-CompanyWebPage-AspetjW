"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MedicalSupply, InboundOrderCreate } from "@/types/inventory";
import { getProducts, createInboundOrder } from "@/lib/inventory";

export default function InboundOrderPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<MedicalSupply[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar productos");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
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

    if (!formData.cantidad || parseInt(formData.cantidad, 10) <= 0) {
      setError("La cantidad debe ser mayor a 0");
      return;
    }

    try {
      setSubmitting(true);
      const payload: InboundOrderCreate = {
        idProducto: formData.idProducto,
        cantidad: parseInt(formData.cantidad, 10),
        notas: formData.notas || undefined,
      };

      const result = await createInboundOrder(payload);
      setSuccess(
        `✓ Recepción registrada exitosamente. Orden: ${result.id}`
      );

      // Limpiar formulario
      setFormData({ idProducto: "", cantidad: "", notas: "" });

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
          Registrar Recepción de Suministros
        </h1>
        <p className="text-gray-600 mt-1">
          Ingresa los datos de la entrega recibida de suministros médicos
        </p>
      </div>

      {/* Alertas */}
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* Selector de Producto */}
        <div>
          <label htmlFor="idProducto" className="block text-sm font-medium text-gray-900 mb-2">
            Suministro *
          </label>
          <select
            id="idProducto"
            name="idProducto"
            value={formData.idProducto}
            onChange={handleChange}
            required
            className="border border-gray-300 rounded px-3 py-2"
          >
            <option value="">-- Selecciona un suministro --</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.nombre} (Stock actual: {product.stockActual})
              </option>
            ))}
          </select>
        </div>

        {/* Cantidad */}
        <div>
          <label htmlFor="cantidad" className="block text-sm font-medium text-gray-900 mb-2">
            Cantidad a Recibir *
          </label>
          <input
            type="number"
            id="cantidad"
            name="cantidad"
            value={formData.cantidad}
            onChange={handleChange}
            placeholder="10"
            min="1"
            required
            className="border border-gray-300 rounded px-3 py-2"
          />
          <p className="text-xs text-gray-500 mt-1">
            Ingresa la cantidad de unidades recibidas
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
            placeholder="Ej: Envío de proveedor ABC, lote #12345..."
            rows={3}
            className="border border-gray-300 rounded px-3 py-2"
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
            disabled={submitting}
            className="btn-primary text-white px-6 py-2 disabled:opacity-50"
          >
            {submitting ? "Registrando..." : "Registrar Recepción"}
          </button>
        </div>
      </form>
    </div>
  );
}
