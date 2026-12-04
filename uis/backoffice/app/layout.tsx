import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HealthCore Backoffice - Inventario de Suministros",
  description: "Gestión de suministros médicos para clínicas",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-gray-50">
        <div className="min-h-screen">
          {/* Encabezado */}
          <header className="bg-white border-b border-gray-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-healthcore-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold">HC</span>
                  </div>
                  <h1 className="text-xl font-semibold text-gray-900">
                    HealthCore Backoffice
                  </h1>
                </div>
                <nav className="flex gap-6">
                  <a
                    href="/"
                    className="text-gray-600 hover:text-gray-900 font-medium"
                  >
                    Inicio
                  </a>
                  <a
                    href="/inventory/products"
                    className="text-gray-600 hover:text-gray-900 font-medium"
                  >
                    Suministros
                  </a>
                  <a
                    href="/inventory/orders"
                    className="text-gray-600 hover:text-gray-900 font-medium"
                  >
                    Órdenes
                  </a>
                </nav>
              </div>
            </div>
          </header>

          {/* Contenido */}
          <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>

          {/* Footer */}
          <footer className="border-t border-gray-200 bg-white mt-12">
            <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
              <p>&copy; 2026 HealthCore. Sistema de Gestión de Inventario.</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
