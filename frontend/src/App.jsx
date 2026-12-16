import { useState, useEffect } from 'react'
import hoodieNegro from './assets/productos/HoodieOversizeNegro.jpg.jpg'
import hoodieGris from './assets/productos/HoodieOversizegris.jpg.jpg'
import camisetaBlanca from './assets/productos/camisetablanca.jpg.jpg'
import camisetaNegra from './assets/productos/camisetanegra.jpg.jpg'
import shortAzul from './assets/productos/shortazul.jpg.jpg'
import shortGris from './assets/productos/shortgris.jpg.jpg'
import zapasNegras from './assets/productos/zapasnegras.jpg.jpg'
import zapasRojas from './assets/productos/zapasrojas.jpg.jpg'
const API = 'http://localhost:3000/api'



const obtenerImagen = (nombre, color) => {
  const producto = (nombre || '').toLowerCase()
  const tono = (color || '').toLowerCase()

  if (producto.includes('camiseta')) {
    return tono.includes('blanc') ? camisetaBlanca : camisetaNegra
  }

  if (producto.includes('short')) {
    return tono.includes('gris') ? shortGris : shortAzul
  }

  if (
    producto.includes('zapatilla') ||
    producto.includes('zapas')
  ) {
    return tono.includes('roj') ? zapasRojas : zapasNegras
  }

  if (
    producto.includes('buzo') ||
    producto.includes('hoodie')
  ) {
    return tono.includes('negr') ? hoodieNegro : hoodieGris
  }

  return null
}

function App() {
  const [productos, setProductos] = useState([])
  const [carrito, setCarrito] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [mostrarCarrito, setMostrarCarrito] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [comprando, setComprando] = useState(false)
  const [idCliente, setIdCliente] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cargarProductos = async () => {
    const respuesta = await fetch(`${API}/productos`)

    if (!respuesta.ok) {
      throw new Error('No se pudieron cargar los productos.')
    }

    const datos = await respuesta.json()

    const productosAdaptados = datos.map(p => ({
      id: p.idVarianteProducto,
      idProducto: p.idProducto,
      idVarianteProducto: p.idVarianteProducto,
      nombre: p.nombreProducto,
      descripcion: p.descripcion,
      precio: Number(p.precio),
      stock: Number(p.stock),
      categoria: p.tipo || 'Deportes',
      color: p.color,
      talle: p.talle,
      imagen: obtenerImagen(p.nombreProducto, p.color)
    }))

    setProductos(productosAdaptados)
  }

  useEffect(() => {
    const iniciar = async () => {
      try {
        await cargarProductos()
      } catch (err) {
        setError('No se pudo conectar con el servidor. Verificá que el backend esté iniciado.')
      } finally {
        setCargando(false)
      }
    }

    iniciar()
  }, [])

  const agregar = (producto) => {
    if (producto.stock <= 0) return

    setCarrito(actual => {
      const existente = actual.find(p => p.id === producto.id)

      if (existente) {
        if (existente.cantidad >= producto.stock) return actual

        return actual.map(p =>
          p.id === producto.id
            ? { ...p, cantidad: p.cantidad + 1 }
            : p
        )
      }

      return [...actual, { ...producto, cantidad: 1 }]
    })
  }

  const quitar = (id) => {
    setCarrito(actual => actual.filter(p => p.id !== id))
  }

  const cambiarCantidad = (id, cambio) => {
    setCarrito(actual => actual.map(p => {
      if (p.id !== id) return p

      return {
        ...p,
        cantidad: Math.max(1, Math.min(p.stock, p.cantidad + cambio))
      }
    }))
  }

  const total = carrito.reduce(
    (suma, p) => suma + p.precio * p.cantidad,
    0
  )

  const cantidadTotal = carrito.reduce(
    (suma, p) => suma + p.cantidad,
    0
  )

  const filtrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.categoria.toLowerCase().includes(busqueda.toLowerCase())
  )

  const confirmarCompra = async () => {
    const cliente = Number(idCliente)

    if (!Number.isInteger(cliente) || cliente <= 0) {
      setError('Ingresá un ID de cliente válido.')
      return
    }

    if (carrito.length === 0) {
      setError('El carrito está vacío.')
      return
    }

    setError('')
    setMensaje('')
    setComprando(true)

    try {
      const respuesta = await fetch(`${API}/compras`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          idCliente: cliente,
          items: carrito.map(p => ({
            idVarianteProducto: p.idVarianteProducto,
            cantidad: p.cantidad
          }))
        })
      })

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.error || datos.mensaje || 'No se pudo realizar la compra.')
      }

      setCarrito([])
      setMensaje('¡Compra realizada correctamente!')
      setIdCliente('')

      try {
        await cargarProductos()
      } catch {
        setMensaje('Compra realizada. No se pudo actualizar el catálogo.')
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setComprando(false)
    }
  }

  return (
    <>
      <header className="navbar">
        <a href="#inicio" className="logo">
          🏆 MUNDO<span> VIRTUAL</span>
        </a>

        <nav>
          <a href="#inicio">Inicio</a>
          <a href="#catalogo">Productos</a>
          <a href="#nosotros">Nosotros</a>
          <a href="#contacto">Contacto</a>
        </nav>

        <button
          className="cart-button"
          onClick={() => setMostrarCarrito(true)}
        >
          🛒 Carrito ({cantidadTotal})
        </button>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-content">
            <p className="eyebrow">EQUIPÁ TU PASIÓN</p>
            <h1>EL DEPORTE<br />EMPIEZA ACÁ.</h1>
            <p>
              Todo lo que necesitás para entrenar, competir y superarte.
            </p>
            <a className="primary-button" href="#catalogo">
              EXPLORAR PRODUCTOS →
            </a>
          </div>

        </section>

        <section className="benefits">
          <div>🚚 <span>Envíos a todo el país</span></div>
          <div>🏅 <span>Equipamiento deportivo</span></div>
        </section>

        <section id="catalogo">
          <h2>Encontrá tu próximo desafío</h2>

          <input
            className="search"
            type="text"
            placeholder="Buscar productos o categorías..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />

          {error && (
            <p role="alert">{error}</p>
          )}

          {cargando ? (
            <p>Cargando productos...</p>
          ) : (
            <div className="products-grid">
              {filtrados.map(producto => (
                <article className="product-card" key={producto.id}>
                  <div className="product-image">
  {producto.imagen ? (
    <img
      src={producto.imagen}
      alt={`${producto.nombre} ${producto.color || ''}`}
    />
  ) : (
    '🏃'
  )}
</div>

                  <div className="product-info">
                    <small>{producto.categoria}</small>
                    <h3>{producto.nombre}</h3>
                    <p>{producto.descripcion}</p>

                    <p>
                      Color: {producto.color || 'No especificado'}
                    </p>

                    <p>
                      Talle: {producto.talle || 'Único'}
                    </p>

                    <h3 className="price">
                      {producto.precio.toLocaleString('es-AR', {
                        style: 'currency',
                        currency: 'ARS',
                        maximumFractionDigits: 0
                      })}
                    </h3>

                    <small>
                      Stock: {producto.stock} unidades
                    </small>

                    <button
                      className="add-button"
                      disabled={producto.stock <= 0}
                      onClick={() => agregar(producto)}
                    >
                      {producto.stock <= 0
                        ? 'Sin stock'
                        : '+ Agregar al carrito'}
                    </button>
                  </div>
                </article>
              ))}

              {filtrados.length === 0 && (
                <p>No encontramos productos.</p>
              )}
            </div>
          )}
        </section>

        <section className="about" id="nosotros">
          <h2>Más que una tienda, una pasión.</h2>
          <p>
            En Mundo Virtual creemos que cada objetivo comienza
            con las herramientas adecuadas. Encontrá todo para
            tu actividad deportiva.
          </p>
        </section>

        <section className="contact" id="contacto">
          <h2>¿Tenés alguna consulta?</h2>
          <p>Estamos para ayudarte a encontrar lo que necesitás.</p>
          <a href="mailto:mundovirtual@example.com">
            Contactanos por email
          </a>
        </section>
      </main>

      <footer>
        <strong>🏆 MUNDO VIRTUAL</strong>
        <p>Tu pasión, nuestro compromiso.</p>
        <small>
          © 2026 Mundo Virtual · Proyecto académico Full Stack
        </small>
      </footer>

      {mostrarCarrito && (
        <div
          className="cart-overlay"
          onClick={() => setMostrarCarrito(false)}
        >
          <section
            className="cart-section"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="close-cart"
              onClick={() => setMostrarCarrito(false)}
            >
              ✕
            </button>

            <h2>🛒 Tu carrito</h2>

            {mensaje && <p>{mensaje}</p>}
            {error && <p role="alert">{error}</p>}

            {carrito.length === 0 ? (
              <p>Tu carrito está vacío.</p>
            ) : (
              carrito.map(p => (
                <div className="cart-item" key={p.id}>
                  <span>
                    {p.nombre} · {p.color} · Talle {p.talle}
                  </span>

                  <div className="cart-controls">
                    <button onClick={() => cambiarCantidad(p.id, -1)}>
                      −
                    </button>

                    {p.cantidad}

                    <button onClick={() => cambiarCantidad(p.id, 1)}>
                      +
                    </button>

                    <button onClick={() => quitar(p.id)}>
                      🗑️
                    </button>
                  </div>

                  <strong>
                    {(p.precio * p.cantidad).toLocaleString('es-AR', {
                      style: 'currency',
                      currency: 'ARS',
                      maximumFractionDigits: 0
                    })}
                  </strong>
                </div>
              ))
            )}

            <h3>
              Total: {total.toLocaleString('es-AR', {
                style: 'currency',
                currency: 'ARS',
                maximumFractionDigits: 0
              })}
            </h3>

            {carrito.length > 0 && (
              <>
                <label htmlFor="idCliente">
                  ID del cliente registrado:
                </label>

                <input
                  id="idCliente"
                  type="number"
                  min="1"
                  value={idCliente}
                  onChange={e => setIdCliente(e.target.value)}
                  placeholder="Ingresá el ID del cliente"
                />
              </>
            )}

            <button
              className="add-button"
              disabled={!carrito.length || comprando}
              onClick={confirmarCompra}
            >
              {comprando ? 'Procesando...' : 'Confirmar compra'}
            </button>
          </section>
        </div>
      )}
    </>
  )
}

export default App