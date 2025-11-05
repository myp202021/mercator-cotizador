'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { jsPDF } from 'jspdf'

interface Item {
  id: string
  descripcion: string
  especificacion: string
  empaque: string
  cantidad: number
  unidad: string
  precio_fob_unitario: number
  precio_fob_total: number
}

interface Cotizacion {
  id?: string
  numero_cotizacion: string
  cliente: string
  fecha: string
  total: number
  items: Item[]
  container: string
  puerto_embarque: string
  oferta_valida: string
  produccion: string
  condiciones_pago: string
  notas: string
  proveedor: string
  direccion: string
  persona_contacto: string
  email: string
}

export default function CotizadorPage() {
  const [loading, setLoading] = useState(false)
  const [vistaActual, setVistaActual] = useState<'formulario' | 'historial'>('formulario')
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([])
  const [editandoId, setEditandoId] = useState<string | null>(null)

  // Información General
  const [numeroCotizacion, setNumeroCotizacion] = useState('')
  const [cliente, setCliente] = useState('')
  const [container, setContainer] = useState('')
  const [puertoEmbarque, setPuertoEmbarque] = useState('QINGDAO')
  const [ofertaValida, setOfertaValida] = useState('5 días')
  const [produccion, setProduccion] = useState('35 días')
  const [condicionesPago, setCondicionesPago] = useState('Pago del 100% contra la entrega del B/L original')

  const fechaActual = new Date().toLocaleDateString('es-CL', { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-')
  const [notas, setNotas] = useState(`1. La cotización es modalidad FOB. Debido a las variaciones del valor del transporte marítimo, sólo podremos definir el precio del flete al momento del embarque. Actualmente nosotros trabajamos con 3 forwarder de los cuales informamos el costo del transporte, para que sea evaluado por el cliente y si estima adecuado de el Ok. En el caso que el cliente tenga un precio menor incluyendo los costos en origen y destino para el envío, nosotros no tenemos inconveniente en realizar el traslado con el forwarder informado por el cliente, siempre que la tarifa sea menor a la informada por nosotros.

2. El tiempo de producción mínimo son 35 días y luego tenemos 10 días entre el traslado y zarpe del puerto, posterior a esto se deben considerar 45 días de traslado desde China a Chile, por lo que en total se deben considerar 90 ± 10 días.

3. La garantía del producto es 12 meses desde su fecha de producción.

4. Tener presente que los tiempos informados están considerando condiciones normales de producción y despacho y no considera eventos de fuerza mayor que puedan modificar los tiempos de entrega como son: Desastres naturales (huracanes y terremotos), Huelgas en Puertos y cualquier otro evento que pueda escapar a la gestión como proveedor.

5. Fecha de cotización: ${fechaActual}`)

  // Información Proveedor
  const [proveedor, setProveedor] = useState('Mercator Group')
  const [direccion, setDireccion] = useState('Franklin 338, Santiago Centro, Chile')
  const [personaContacto, setPersonaContacto] = useState('Jose Marilaf Pablaza')
  const [email, setEmail] = useState('jmarilaf@mercator-group.com')

  // Items
  const [items, setItems] = useState<Item[]>([
    {
      id: Math.random().toString(),
      descripcion: '',
      especificacion: '',
      empaque: '',
      cantidad: 1,
      unidad: 'unidad',
      precio_fob_unitario: 0,
      precio_fob_total: 0
    }
  ])

  useEffect(() => {
    cargarCotizaciones()
  }, [])

  const cargarCotizaciones = async () => {
    try {
      const res = await fetch('/api/cotizaciones')
      const data = await res.json()
      setCotizaciones(data.cotizaciones || [])
    } catch (error) {
      console.error('Error cargando cotizaciones:', error)
    }
  }

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Math.random().toString(),
        descripcion: '',
        especificacion: '',
        empaque: '',
        cantidad: 1,
        unidad: 'unidad',
        precio_fob_unitario: 0,
        precio_fob_total: 0
      }
    ])
  }

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  const updateItem = (id: string, field: keyof Item, value: any) => {
    setItems(
      items.map(item => {
        if (item.id === id) {
          const updated = { ...item, [field]: value }
          if (field === 'cantidad' || field === 'precio_fob_unitario') {
            updated.precio_fob_total = updated.cantidad * updated.precio_fob_unitario
          }
          return updated
        }
        return item
      })
    )
  }

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.precio_fob_total, 0)
  }

  const limpiarFormulario = () => {
    setNumeroCotizacion('')
    setCliente('')
    setContainer('')
    setPuertoEmbarque('QINGDAO')
    setOfertaValida('5 días')
    setProduccion('35 días')
    setCondicionesPago('Pago del 100% contra la entrega del B/L original')
    setProveedor('Mercator Group')
    setDireccion('Franklin 338, Santiago Centro, Chile')
    setPersonaContacto('Jose Marilaf Pablaza')
    setEmail('jmarilaf@mercator-group.com')
    const fechaNueva = new Date().toLocaleDateString('es-CL', { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-')
    setNotas(`1. La cotización es modalidad FOB. Debido a las variaciones del valor del transporte marítimo, sólo podremos definir el precio del flete al momento del embarque. Actualmente nosotros trabajamos con 3 forwarder de los cuales informamos el costo del transporte, para que sea evaluado por el cliente y si estima adecuado de el Ok. En el caso que el cliente tenga un precio menor incluyendo los costos en origen y destino para el envío, nosotros no tenemos inconveniente en realizar el traslado con el forwarder informado por el cliente, siempre que la tarifa sea menor a la informada por nosotros.

2. El tiempo de producción mínimo son 35 días y luego tenemos 10 días entre el traslado y zarpe del puerto, posterior a esto se deben considerar 45 días de traslado desde China a Chile, por lo que en total se deben considerar 90 ± 10 días.

3. La garantía del producto es 12 meses desde su fecha de producción.

4. Tener presente que los tiempos informados están considerando condiciones normales de producción y despacho y no considera eventos de fuerza mayor que puedan modificar los tiempos de entrega como son: Desastres naturales (huracanes y terremotos), Huelgas en Puertos y cualquier otro evento que pueda escapar a la gestión como proveedor.

5. Fecha de cotización: ${fechaNueva}`)
    setItems([{
      id: Math.random().toString(),
      descripcion: '',
      especificacion: '',
      empaque: '',
      cantidad: 1,
      unidad: 'unidad',
      precio_fob_unitario: 0,
      precio_fob_total: 0
    }])
    setEditandoId(null)
  }

  const cargarCotizacionParaEditar = (cot: Cotizacion) => {
    setNumeroCotizacion(cot.numero_cotizacion)
    setCliente(cot.cliente)
    setContainer(cot.container)
    setPuertoEmbarque(cot.puerto_embarque)
    setOfertaValida(cot.oferta_valida)
    setProduccion(cot.produccion)
    setCondicionesPago(cot.condiciones_pago)
    setNotas(cot.notas)
    setProveedor(cot.proveedor)
    setDireccion(cot.direccion)
    setPersonaContacto(cot.persona_contacto)
    setEmail(cot.email)
    setItems(cot.items)
    setEditandoId(cot.id || null)
    setVistaActual('formulario')
  }

  const guardarCotizacion = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const cotizacion: any = {
        numero_cotizacion: numeroCotizacion,
        cliente,
        fecha: fechaActual,
        total: calculateTotal(),
        items,
        container,
        puerto_embarque: puertoEmbarque,
        oferta_valida: ofertaValida,
        produccion,
        condiciones_pago: condicionesPago,
        notas,
        proveedor,
        direccion,
        persona_contacto: personaContacto,
        email
      }

      if (editandoId) {
        cotizacion.id = editandoId
      }

      const res = await fetch('/api/cotizaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cotizacion)
      })

      if (!res.ok) throw new Error('Error al guardar')

      await cargarCotizaciones()
      limpiarFormulario()
      setVistaActual('historial')
      alert('Cotización guardada exitosamente')
    } catch (error) {
      alert('Error al guardar cotización')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const eliminarCotizacion = async (id: string) => {
    if (!confirm('¿Eliminar esta cotización?')) return

    try {
      await fetch(`/api/cotizaciones?id=${id}`, { method: 'DELETE' })
      await cargarCotizaciones()
    } catch (error) {
      alert('Error al eliminar')
    }
  }

  const exportToPDF = async (cotizacion?: Cotizacion) => {
    const doc = new jsPDF()

    const datos = cotizacion || {
      numero_cotizacion: numeroCotizacion,
      cliente,
      fecha: fechaActual,
      total: calculateTotal(),
      items,
      container,
      puerto_embarque: puertoEmbarque,
      oferta_valida: ofertaValida,
      produccion,
      condiciones_pago: condicionesPago,
      notas,
      proveedor,
      direccion,
      persona_contacto: personaContacto,
      email
    }

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 15
    let yPos = 50

    // Header
    doc.setFillColor(31, 58, 95)
    doc.rect(0, 0, pageWidth, 40, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(24)
    doc.setFont('helvetica', 'bold')
    doc.text('MERCATOR GROUP', margin, 25)

    // Reset color
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(10)

    // Información General
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(31, 58, 95)
    doc.text('INFORMACIÓN GENERAL', margin, yPos)
    yPos += 8

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(0, 0, 0)
    doc.text(`N° Cotización: ${datos.numero_cotizacion}`, margin, yPos)
    doc.text(`Cliente: ${datos.cliente}`, margin + 80, yPos)
    yPos += 6
    doc.text(`Container: ${datos.container}`, margin, yPos)
    doc.text(`Puerto: ${datos.puerto_embarque}`, margin + 80, yPos)
    yPos += 6
    doc.text(`Oferta Válida: ${datos.oferta_valida}`, margin, yPos)
    doc.text(`Producción: ${datos.produccion}`, margin + 80, yPos)
    yPos += 10

    // Información Proveedor
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(31, 58, 95)
    doc.text('INFORMACIÓN PROVEEDOR', margin, yPos)
    yPos += 8

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(0, 0, 0)
    doc.text(`Proveedor: ${datos.proveedor}`, margin, yPos)
    yPos += 6
    doc.text(`Dirección: ${datos.direccion}`, margin, yPos)
    yPos += 6
    doc.text(`Contacto: ${datos.persona_contacto}`, margin, yPos)
    doc.text(`Email: ${datos.email}`, margin + 80, yPos)
    yPos += 10

    // Productos
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(31, 58, 95)
    doc.text('PRODUCTOS', margin, yPos)
    yPos += 8

    doc.setFontSize(10)
    datos.items.forEach((item: Item, index: number) => {
      if (yPos > pageHeight - 40) {
        doc.addPage()
        yPos = 20
      }

      doc.setFont('helvetica', 'bold')
      doc.text(`Producto #${index + 1}`, margin, yPos)
      yPos += 6

      doc.setFont('helvetica', 'normal')
      doc.text(`Descripción: ${item.descripcion}`, margin + 5, yPos)
      yPos += 5
      if (item.especificacion) {
        doc.text(`Especificación: ${item.especificacion}`, margin + 5, yPos)
        yPos += 5
      }
      if (item.empaque) {
        doc.text(`Empaque: ${item.empaque}`, margin + 5, yPos)
        yPos += 5
      }
      doc.text(`Cantidad: ${item.cantidad} ${item.unidad}`, margin + 5, yPos)
      yPos += 5
      doc.text(`Precio FOB Unitario: $${item.precio_fob_unitario.toFixed(2)} USD`, margin + 5, yPos)
      yPos += 5
      doc.text(`Precio FOB Total: $${item.precio_fob_total.toFixed(2)} USD`, margin + 5, yPos)
      yPos += 8
    })

    // Total
    yPos += 5
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(31, 58, 95)
    doc.text(`TOTAL: $${datos.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD FOB`, margin, yPos)
    yPos += 12

    // Condiciones de Pago
    if (yPos > pageHeight - 60) {
      doc.addPage()
      yPos = 20
    }

    doc.setFontSize(12)
    doc.text('CONDICIONES DE PAGO', margin, yPos)
    yPos += 7

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(0, 0, 0)
    const condicionesLines = doc.splitTextToSize(datos.condiciones_pago, pageWidth - margin * 2)
    doc.text(condicionesLines, margin, yPos)
    yPos += condicionesLines.length * 5 + 5

    // Notas
    if (yPos > pageHeight - 60) {
      doc.addPage()
      yPos = 20
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(31, 58, 95)
    doc.text('NOTAS ADICIONALES', margin, yPos)
    yPos += 7

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(0, 0, 0)
    const notasLines = doc.splitTextToSize(datos.notas, pageWidth - margin * 2)
    doc.text(notasLines, margin, yPos)

    // Footer
    const totalPages = doc.getNumberOfPages()
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.text(
        `Mercator Group - www.mercator-group.com - Página ${i} de ${totalPages}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      )
    }

    doc.save(`Cotizacion_${datos.numero_cotizacion || 'Mercator'}_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-xl p-6 mb-6 border-t-4 border-[#1F3A5F]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Image src="/logo-color.png" alt="Mercator Group" width={120} height={40} />
              <div>
                <h1 className="text-3xl font-bold text-[#1F3A5F]">Cotizador</h1>
                <p className="text-sm text-gray-600">Mercator Group</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  limpiarFormulario()
                  setVistaActual('formulario')
                }}
                className={`px-4 py-2 rounded-md font-semibold transition-colors ${
                  vistaActual === 'formulario'
                    ? 'bg-[#1F3A5F] text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Nueva Cotización
              </button>
              <button
                onClick={() => setVistaActual('historial')}
                className={`px-4 py-2 rounded-md font-semibold transition-colors ${
                  vistaActual === 'historial'
                    ? 'bg-[#1F3A5F] text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Historial ({cotizaciones.length})
              </button>
            </div>
          </div>
        </div>

        {vistaActual === 'formulario' ? (
          <form onSubmit={guardarCotizacion} className="space-y-6">
            {/* Información General */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-[#1F3A5F] mb-4">Información General</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">N° Cotización *</label>
                  <input
                    type="text"
                    required
                    value={numeroCotizacion}
                    onChange={e => setNumeroCotizacion(e.target.value)}
                    placeholder="Ej: 18072025"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cliente *</label>
                  <input
                    type="text"
                    required
                    value={cliente}
                    onChange={e => setCliente(e.target.value)}
                    placeholder="Nombre del cliente"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Container</label>
                  <input
                    type="text"
                    value={container}
                    onChange={e => setContainer(e.target.value)}
                    placeholder="Ej: 2x40HQ"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Puerto Embarque</label>
                  <input
                    type="text"
                    value={puertoEmbarque}
                    onChange={e => setPuertoEmbarque(e.target.value)}
                    placeholder="Ej: QINGDAO"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Oferta Válida</label>
                  <input
                    type="text"
                    value={ofertaValida}
                    onChange={e => setOfertaValida(e.target.value)}
                    placeholder="Ej: 5 días"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Producción</label>
                  <input
                    type="text"
                    value={produccion}
                    onChange={e => setProduccion(e.target.value)}
                    placeholder="Ej: 35 días"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
              </div>
            </div>

            {/* Información Proveedor */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-[#1F3A5F] mb-4">Información Proveedor</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Proveedor</label>
                  <input
                    type="text"
                    value={proveedor}
                    onChange={e => setProveedor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Dirección</label>
                  <input
                    type="text"
                    value={direccion}
                    onChange={e => setDireccion(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Persona Contacto</label>
                  <input
                    type="text"
                    value={personaContacto}
                    onChange={e => setPersonaContacto(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
              </div>
            </div>

            {/* Productos */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[#1F3A5F]">Productos</h2>
                <button
                  type="button"
                  onClick={addItem}
                  className="px-4 py-2 bg-[#1F3A5F] text-white rounded-md hover:bg-[#2B5282] font-semibold"
                >
                  + Agregar Producto
                </button>
              </div>

              <div className="space-y-6">
                {items.map((item, index) => (
                  <div key={item.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900">Producto #{index + 1}</h3>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-red-600 hover:text-red-800 font-semibold text-sm"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción *</label>
                        <input
                          type="text"
                          required
                          value={item.descripcion}
                          onChange={e => updateItem(item.id, 'descripcion', e.target.value)}
                          placeholder="Nombre del producto"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Especificación</label>
                        <input
                          type="text"
                          value={item.especificacion}
                          onChange={e => updateItem(item.id, 'especificacion', e.target.value)}
                          placeholder="Ej: Acero inoxidable"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Empaque</label>
                        <input
                          type="text"
                          value={item.empaque}
                          onChange={e => updateItem(item.id, 'empaque', e.target.value)}
                          placeholder="Ej: Caja de cartón"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Cantidad *</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={item.cantidad}
                            onChange={e => updateItem(item.id, 'cantidad', parseInt(e.target.value) || 1)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Unidad</label>
                          <input
                            type="text"
                            value={item.unidad}
                            onChange={e => updateItem(item.id, 'unidad', e.target.value)}
                            placeholder="unidad"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Precio FOB Unitario (USD)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.precio_fob_unitario}
                          onChange={e => updateItem(item.id, 'precio_fob_unitario', parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Precio FOB Total (USD)</label>
                        <input
                          type="number"
                          disabled
                          value={item.precio_fob_total.toFixed(2)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-end items-center">
                  <span className="text-xl font-bold text-gray-900 mr-4">Total cotizado en USD FOB:</span>
                  <span className="text-2xl font-bold text-[#1F3A5F]">
                    ${calculateTotal().toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Condiciones de Pago y Notas */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-[#1F3A5F] mb-4">Condiciones y Notas</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Condiciones de Pago</label>
                  <textarea
                    value={condicionesPago}
                    onChange={e => setCondicionesPago(e.target.value)}
                    rows={3}
                    placeholder="Ej: 30% adelanto, 70% contra entrega"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Notas Adicionales</label>
                  <textarea
                    value={notas}
                    onChange={e => setNotas(e.target.value)}
                    rows={8}
                    placeholder="Notas adicionales..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1F3A5F]"
                  />
                </div>
              </div>
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => exportToPDF()}
                className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 font-semibold"
              >
                Exportar PDF
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-[#1F3A5F] text-white rounded-md hover:bg-[#2B5282] font-semibold disabled:bg-gray-400"
              >
                {loading ? 'Guardando...' : editandoId ? 'Actualizar Cotización' : 'Guardar Cotización'}
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-[#1F3A5F] mb-6">Histórico de Cotizaciones</h2>
            {cotizaciones.length === 0 ? (
              <p className="text-gray-600 text-center py-8">No hay cotizaciones guardadas</p>
            ) : (
              <div className="space-y-4">
                {cotizaciones.map(cot => (
                  <div key={cot.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-900">Cotización #{cot.numero_cotizacion}</h3>
                        <p className="text-gray-600">Cliente: {cot.cliente}</p>
                        <p className="text-gray-600">Fecha: {cot.fecha}</p>
                        <p className="text-[#1F3A5F] font-bold text-lg mt-2">
                          Total: ${cot.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => exportToPDF(cot)}
                          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-semibold"
                        >
                          PDF
                        </button>
                        <button
                          onClick={() => cargarCotizacionParaEditar(cot)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => eliminarCotizacion(cot.id!)}
                          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 font-semibold"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
