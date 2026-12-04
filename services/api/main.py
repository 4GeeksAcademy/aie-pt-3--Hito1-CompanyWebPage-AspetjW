"""
FastAPI Backend - HealthCore Inventory Management API

Endpoints:
- /inventory/products - GET productos con stock
- /inventory/orders - GET historial de órdenes
- /inventory/orders/inbound - POST nueva recepción de suministros
- /inventory/orders/outbound - POST nuevo consumo de suministros

Requisito de autenticación: Header Authorization: Bearer <token>
"""

from fastapi import FastAPI, HTTPException, Depends, Header, status
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field

app = FastAPI(
    title="HealthCore Inventory API",
    description="API de gestión de suministros médicos para HealthCore",
    version="1.0.0"
)

# CORS: Permitir peticiones desde frontend local
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En prod: list específica
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# MODELOS DE DATOS
# ============================================================================

class MedicalSupply(BaseModel):
    """Modelo de suministro médico (inventario)"""
    id: str = Field(..., example="supply-001")
    nombre: str = Field(..., example="Jeringa 10ml")
    categoria: str = Field(..., example="Inyectables")
    precioUnitario: float = Field(..., ge=0.01, example=5.50)
    unidadMedida: str = Field(..., example="unidad")
    stockMinimo: int = Field(..., ge=0, example=10)
    stockActual: int = Field(..., ge=0, example=45)
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "supply-001",
                "nombre": "Jeringa 10ml",
                "categoria": "Inyectables",
                "precioUnitario": 5.50,
                "unidadMedida": "unidad",
                "stockMinimo": 10,
                "stockActual": 45
            }
        }


class SupplyOrder(BaseModel):
    """Modelo base para órdenes de suministros"""
    id: str = Field(..., example="order-001")
    idProducto: str = Field(..., example="supply-001")
    nombreProducto: str = Field(..., example="Jeringa 10ml")
    cantidad: int = Field(..., gt=0, example=10)
    tipoOrden: str = Field(..., example="inbound", description="inbound o outbound")
    fechaCreacion: datetime
    usuarioCreador: str = Field(..., example="user-uuid-123")
    notas: Optional[str] = None


class InboundOrderCreate(BaseModel):
    """Payload para crear orden de recepción de suministros"""
    idProducto: str = Field(..., example="supply-001")
    cantidad: int = Field(..., gt=0, example=20)
    notas: Optional[str] = None


class OutboundOrderCreate(BaseModel):
    """Payload para crear orden de consumo de suministros"""
    idProducto: str = Field(..., gt=0, example="supply-001")
    cantidad: int = Field(..., gt=0, example=5)
    notas: Optional[str] = None


# ============================================================================
# BASE DE DATOS EN MEMORIA (Simulación)
# En producción: PostgreSQL + ORM (SQLAlchemy)
# ============================================================================

SUPPLIES_DB = {
    "supply-001": {
        "id": "supply-001",
        "nombre": "Jeringa 10ml",
        "categoria": "Inyectables",
        "precioUnitario": 5.50,
        "unidadMedida": "unidad",
        "stockMinimo": 10,
        "stockActual": 45,
    },
    "supply-002": {
        "id": "supply-002",
        "nombre": "Vendaje elástico 5cm",
        "categoria": "Curaciones",
        "precioUnitario": 2.30,
        "unidadMedida": "metro",
        "stockMinimo": 50,
        "stockActual": 120,
    },
    "supply-003": {
        "id": "supply-003",
        "nombre": "Algodón médico 500g",
        "categoria": "Higiene",
        "precioUnitario": 3.75,
        "unidadMedida": "bolsa",
        "stockMinimo": 15,
        "stockActual": 8,  # Stock bajo
    },
    "supply-004": {
        "id": "supply-004",
        "nombre": "Suero fisiológico 1L",
        "categoria": "Soluciones",
        "precioUnitario": 8.00,
        "unidadMedida": "botella",
        "stockMinimo": 20,
        "stockActual": 32,
    },
}

ORDERS_DB = []


# ============================================================================
# MIDDLEWARE: AUTENTICACIÓN
# ============================================================================

def verificar_token(authorization: Optional[str] = Header(None)) -> str:
    """
    Middleware de autenticación simple.
    En producción: JWT real, consultar BD de usuarios.
    """
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Falta header Authorization"
        )
    
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Formato de Authorization inválido. Use: Bearer <token>"
        )
    
    token = authorization.split(" ")[1]
    if not token or len(token) < 5:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o expirado"
        )
    
    # Simulación: extraer UUID del token (en prod: JWT decode)
    # Para testing: token = "user-uuid-123"
    return token


# ============================================================================
# ENDPOINTS
# ============================================================================

@app.get("/health", tags=["Health"])
def health_check():
    """Health check - no requiere autenticación"""
    return {"status": "ok", "timestamp": datetime.now().isoformat()}


@app.get("/inventory/products", response_model=list[MedicalSupply], tags=["Inventory"])
def get_products(token: str = Depends(verificar_token)):
    """
    Obtener todos los suministros con su stock actual.
    Requiere: Authorization: Bearer <token>
    """
    return [MedicalSupply(**supply) for supply in SUPPLIES_DB.values()]


@app.get("/inventory/orders", response_model=list[SupplyOrder], tags=["Inventory"])
def get_orders(token: str = Depends(verificar_token)):
    """
    Obtener historial de todas las órdenes (entradas + salidas).
    Requiere: Authorization: Bearer <token>
    """
    return ORDERS_DB


@app.post("/inventory/orders/inbound", response_model=SupplyOrder, tags=["Inventory"])
def create_inbound_order(
    payload: InboundOrderCreate,
    token: str = Depends(verificar_token),
):
    """
    Registrar una nueva recepción de suministros.
    
    Validaciones:
    - El producto debe existir
    - cantidad > 0
    
    Requiere: Authorization: Bearer <token>
    """
    # Validar que el producto existe
    if payload.idProducto not in SUPPLIES_DB:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Producto '{payload.idProducto}' no existe"
        )
    
    supply = SUPPLIES_DB[payload.idProducto]
    
    # Crear orden
    order = SupplyOrder(
        id=f"order-{len(ORDERS_DB) + 1:04d}",
        idProducto=payload.idProducto,
        nombreProducto=supply["nombre"],
        cantidad=payload.cantidad,
        tipoOrden="inbound",
        fechaCreacion=datetime.now(),
        usuarioCreador=token,  # En prod: extraer de JWT
        notas=payload.notas,
    )
    
    # Actualizar stock
    SUPPLIES_DB[payload.idProducto]["stockActual"] += payload.cantidad
    
    # Guardar orden
    ORDERS_DB.append(order.dict())
    
    return order


@app.post("/inventory/orders/outbound", response_model=SupplyOrder, tags=["Inventory"])
def create_outbound_order(
    payload: OutboundOrderCreate,
    token: str = Depends(verificar_token),
):
    """
    Registrar un nuevo consumo/salida de suministros.
    
    Validaciones:
    - El producto debe existir
    - cantidad > 0
    - Stock disponible >= cantidad (error 400 si falla)
    
    Requiere: Authorization: Bearer <token>
    """
    # Validar que el producto existe
    if payload.idProducto not in SUPPLIES_DB:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Producto '{payload.idProducto}' no existe"
        )
    
    supply = SUPPLIES_DB[payload.idProducto]
    
    # Validar stock disponible
    if supply["stockActual"] < payload.cantidad:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Stock insuficiente. "
                f"Disponible: {supply['stockActual']}, "
                f"Solicitado: {payload.cantidad}"
            )
        )
    
    # Crear orden
    order = SupplyOrder(
        id=f"order-{len(ORDERS_DB) + 1:04d}",
        idProducto=payload.idProducto,
        nombreProducto=supply["nombre"],
        cantidad=payload.cantidad,
        tipoOrden="outbound",
        fechaCreacion=datetime.now(),
        usuarioCreador=token,  # En prod: extraer de JWT
        notas=payload.notas,
    )
    
    # Actualizar stock
    SUPPLIES_DB[payload.idProducto]["stockActual"] -= payload.cantidad
    
    # Guardar orden
    ORDERS_DB.append(order.dict())
    
    return order


# ============================================================================
# PUNTO DE ENTRADA
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
