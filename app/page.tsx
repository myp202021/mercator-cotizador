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
}

export default function CotizadorPage() {
  const [loading, setLoading] = useState(false)
  const [vistaActual, setVistaActual] = useState<'formulario' | 'historial'>('formulario')
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([])
  const [editandoId, setEditandoId] = useState<string | null>(null)

  const [numeroCotizacion, setNumeroCotizacion] = useState('')
  const [cliente, setCliente] = useState('')
  const [container, setContainer] = useState('')
  const [puertoEmbarque, setPuertoEmbarque] = useState('QINGDAO')
  const [ofertaValida, setOfertaValida] = useState('5 días')
  const [produccion, setProduccion] = useState('35 días')
  const [condicionesPago, setCondicionesPago] = useState('Pago del 100% contra la entrega del B/L original')

  const fechaActual = new Date().toLocaleDateString('es-CL', { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-')
  const [notas, setNotas] = useState(`1. La cotización es modalidad FOB. Debido a las variaciones del valor del transporte marítimo, sólo podremos definir el precio del flete al momento del embarque.

2. El tiempo de producción mínimo son 35 días y luego tenemos 10 días entre el traslado y zarpe del puerto, posterior a esto se deben considerar 45 días de traslado desde China a Chile, por lo que en total se deben considerar 90 ± 10 días.

3. La garantía del producto es 12 meses desde su fecha de producción.

4. Tener presente que los tiempos informados están considerando condiciones normales de producción y despacho y no considera eventos de fuerza mayor que puedan modificar los tiempos de entrega como son: Desastres naturales (huracanes y terremotos), Huelgas en Puertos y cualquier otro evento que pueda escapar a la gestión como proveedor.

5. Fecha de cotización: ${fechaActual}`)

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
    setItems([...items, {
      id: Math.random().toString(),
      descripcion: '',
      especificacion: '',
      empaque: '',
      cantidad: 1,
      unidad: 'unidad',
      precio_fob_unitario: 0,
      precio_fob_total: 0
    }])
  }

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  const updateItem = (id: string, field: keyof Item, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value }
        if (field === 'cantidad' || field === 'precio_fob_unitario') {
          updated.precio_fob_total = updated.cantidad * updated.precio_fob_unitario
        }
        return updated
      }
      return item
    }))
  }

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.precio_fob_total, 0)
  }

  const exportToPDF = async (cotizacion?: Cotizacion) => {
    setLoading(true)
    try {
      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      const margin = 20
      let y = margin

      const datos = cotizacion || {
        numero_cotizacion: numeroCotizacion,
        cliente,
        container,
        puerto_embarque: puertoEmbarque,
        oferta_valida: ofertaValida,
        produccion,
        condiciones_pago: condicionesPago,
        notas,
        items
      }

      doc.setFillColor(31, 58, 95)
      doc.rect(0, 0, pageWidth, 40, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(24)
      doc.setFont('helvetica', 'bold')
      doc.text('MERCATOR GROUP', margin, 25)

      y = 50
      doc.setTextColor(31, 58, 95)
      doc.setFontSize(18)
      doc.setFont('helvetica', 'bold')
      doc.text('COTIZACIÓN', margin, y)
      y += 10

      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)

      if (datos.numero_cotizacion) { doc.text(`N° Cotización: ${datos.numero_cotizacion}`, margin, y); y += 6 }
      if (datos.cliente) { doc.text(`Cliente: ${datos.cliente}`, margin, y); y += 6 }
      if (datos.container) { doc.text(`Container: ${datos.container}`, margin, y); y += 6 }
      if (datos.puerto_embarque) { doc.text(`Puerto Embarque: ${datos.puerto_embarque}`, margin, y); y += 6 }
      if (datos.oferta_valida) { doc.text(`Oferta Válida: ${datos.oferta_valida}`, margin, y); y += 6 }
      if (datos.produccion) { doc.text(`Producción: ${datos.produccion}`, margin, y); y += 6 }

      y += 5

      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(31, 58, 95)
      doc.text('PROVEEDOR', margin, y)
      y += 8

      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)
      doc.text('Mercator Group', margin, y); y += 6
      doc.text('Franklin 338, Santiago Centro, Chile', margin, y); y += 6
      doc.text('Contacto: Jose Marilaf Pablaza', margin, y); y += 6
      doc.text('Email: jmarilaf@mercator-group.com', margin, y); y += 10

      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(31, 58, 95)
      doc.text('PRODUCTOS', margin, y)
      y += 8

      datos.items.forEach((item: any, index: number) => {
        if (y > pageHeight - 60) { doc.addPage(); y = margin }
        doc.setFontSize(10)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(0, 0, 0)
        doc.text(`${index + 1}. ${item.descripcion}`, margin, y); y += 6
        doc.setFont('helvetica', 'normal')
        if (item.especificacion) { doc.text(`   Especificación: ${item.especificacion}`, margin, y); y += 5 }
        if (item.empaque) { doc.text(`   Empaque: ${item.empaque}`, margin, y); y += 5 }
        doc.text(`   Cantidad: ${item.cantidad} ${item.unidad}`, margin, y); y += 5
        doc.text(`   Precio FOB Unitario: $${item.precio_fob_unitario.toFixed(2)} USD`, margin, y); y += 5
        doc.text(`   Precio FOB Total: $${item.precio_fob_total.toFixed(2)} USD`, margin, y); y += 8
      })

      const total = cotizacion ? cotizacion.total : calculateTotal()
      doc.setFillColor(31, 58, 95)
      doc.rect(margin, y, pageWidth - 2 * margin, 10, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text(`TOTAL: $${total.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD FOB`, margin + 5, y + 7)
      y += 15

      if (y > pageHeight - 80) { doc.addPage(); y = margin }
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(31, 58, 95)
      doc.text('CONDICIONES DE PAGO', margin, y); y += 8
      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)
      const condicionesLines = doc.splitTextToSize(datos.condiciones_pago, pageWidth - 2 * margin)
      doc.text(condicionesLines, margin, y)
      y += condicionesLines.length * 5 + 5

      if (y > pageHeight - 100) { doc.addPage(); y = margin }
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(31, 58, 95)
      doc.text('NOTAS', margin, y); y += 8
      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(0, 0, 0)
      const notasLines = doc.splitTextToSize(datos.notas, pageWidth - 2 * margin)
      doc.text(notasLines, margin, y)

      const totalPages = doc.getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(128, 128, 128)
        doc.text(`Mercator Group - www.mercator-group.com - Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' })
      }

      doc.save(`Cotizacion_${datos.numero_cotizacion || 'Mercator'}_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Error al generar PDF')
    } finally {
      setLoading(false)
    }
  }

  const guardarCotizacion = async () => {
    if (!numeroCotizacion || !cliente) {
      alert('Por favor completa al menos el número de cotización y cliente')
      return
    }

    setLoading(true)
    try {
      const nuevaCotizacion: Cotizacion = {
        id: editandoId || undefined,
        numero_cotizacion: numeroCotizacion,
        cliente,
        fecha: new Date().toISOString(),
        total: calculateTotal(),
        items: JSON.parse(JSON.stringify(items)),
        container,
        puerto_embarque: puertoEmbarque,
        oferta_valida: ofertaValida,
        produccion,
        condiciones_pago: condicionesPago,
        notas
      }

      const res = await fetch('/api/cotizaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaCotizacion)
      })

      if (res.ok) {
        alert('Cotización guardada exitosamente')
        await cargarCotizaciones()
        limpiarFormulario()
        setVistaActual('historial')
      } else {
        alert('Error al guardar cotización')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al guardar cotización')
    } finally {
      setLoading(false)
    }
  }

  const limpiarFormulario = () => {
    setNumeroCotizacion('')
    setCliente('')
    setContainer('')
    setEditandoId(null)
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
  }

  const cargarCotizacionForm = (cotizacion: Cotizacion) => {
    setEditandoId(cotizacion.id || null)
    setNumeroCotizacion(cotizacion.numero_cotizacion)
    setCliente(cotizacion.cliente)
    setContainer(cotizacion.container)
    setPuertoEmbarque(cotizacion.puerto_embarque)
    setOfertaValida(cotizacion.oferta_valida)
    setProduccion(cotizacion.produccion)
    setCondicionesPago(cotizacion.condiciones_pago)
    setNotas(cotizacion.notas)
    setItems(JSON.parse(JSON.stringify(cotizacion.items)))
    setVistaActual('formulario')
  }

  const eliminarCotizacion = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta cotización?')) {
      try {
        const res = await fetch(`/api/cotizaciones?id=${id}`, {
          method: 'DELETE'
        })
        if (res.ok) {
          await cargarCotizaciones()
        }
      } catch (error) {
        console.error('Error:', error)
        alert('Error al eliminar cotización')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-xl p-6 mb-6 border-t-4 border-[#1F3A5F]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Image src="/logo-color.png" alt="Mercator Group" width={120} height={40} className="object-contain" />
              <div>
                <h1 className="text-3xl font-bold text-[#1F3A5F]">Cotizador</h1>
                <p className="text-sm text-gray-600">Mercator Group</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setVistaActual('formulario')} className={`px-6 py-2 rounded-lg font-semibold transition-all ${vistaActual === 'formulario' ? 'bg-[#1F3A5F] text-white shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                Nueva Cotización
              </button>
              <button onClick={() => setVistaActual('historial')} className={`px-6 py-2 rounded-lg font-semibold transition-all ${vistaActual === 'historial' ? 'bg-[#1F3A5F] text-white shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                Historial ({cotizaciones.length})
              </button>
            </div>
          </div>
        </div>

        {vistaActual === 'formulario' ? (
          <form onSubmit={(e) => { e.preventDefault(); guardarCotizacion(); }} className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-[#0693e3]">
              <h2 className="text-xl font-bold text-[#1F3A5F] mb-4">Información General</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">N° Cotización *</label>
                  <input type="text" required value={numeroCotizacion} onChange={e => setNumeroCotizacion(e.target.value)} placeholder="Ej: 18072025" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F] focus:border-[#1F3A5F]" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cliente *</label>
                  <input type="text" required value={cliente} onChange={e => setCliente(e.target.value)} placeholder="Nombre del cliente" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F] focus:border-[#1F3A5F]" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Container</label>
                  <input type="text" value={container} onChange={e => setContainer(e.target.value)} placeholder="Ej: 2x40HQ" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F] focus:border-[#1F3A5F]" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-[#1F3A5F]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[#1F3A5F]">Productos</h2>
                <button type="button" onClick={addItem} className="px-4 py-2 bg-[#1F3A5F] text-white rounded-lg hover:bg-[#0693e3] font-semibold transition-all shadow-md">
                  + Agregar Producto
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={item.id} className="p-4 border-2 border-gray-200 rounded-lg bg-gradient-to-r from-gray-50 to-blue-50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-[#1F3A5F]">Producto #{index + 1}</h3>
                      {items.length > 1 && (
                        <button type="button" onClick={() => removeItem(item.id)} className="text-red-600 hover:text-red-800 font-semibold text-sm">
                          Eliminar
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción *</label>
                        <input type="text" required value={item.descripcion} onChange={e => updateItem(item.id, 'descripcion', e.target.value)} placeholder="Nombre del producto" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F]" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Especificación</label>
                        <input type="text" value={item.especificacion} onChange={e => updateItem(item.id, 'especificacion', e.target.value)} placeholder="Ej: Acero inoxidable" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F]" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Empaque</label>
                        <input type="text" value={item.empaque} onChange={e => updateItem(item.id, 'empaque', e.target.value)} placeholder="Ej: Caja de cartón" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F]" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Cantidad *</label>
                          <input type="number" required min="1" value={item.cantidad} onChange={e => updateItem(item.id, 'cantidad', parseInt(e.target.value) || 1)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F]" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Unidad</label>
                          <input type="text" value={item.unidad} onChange={e => updateItem(item.id, 'unidad', e.target.value)} placeholder="unidad" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F]" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Precio FOB Unitario (USD)</label>
                        <input type="number" step="0.01" value={item.precio_fob_unitario} onChange={e => updateItem(item.id, 'precio_fob_unitario', parseFloat(e.target.value) || 0)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F3A5F]" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Precio FOB Total (USD)</label>
                        <input type="number" disabled value={item.precio_fob_total.toFixed(2)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 font-bold" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-end items-center bg-[#1F3A5F] text-white p-4 rounded-lg shadow-lg">
                  <span className="text-xl font-bold mr-4">Total cotizado en USD FOB:</span>
                  <span className="text-3xl font-bold">${calculateTotal().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <button type="button" onClick={limpiarFormulario} className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-semibold transition-all">
                Limpiar
              </button>
              <button type="submit" disabled={loading} className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold transition-all shadow-lg disabled:bg-gray-400">
                {loading ? 'Guardando...' : '💾 Guardar Cotización'}
              </button>
              <button type="button" onClick={() => exportToPDF()} disabled={loading} className="px-8 py-3 bg-[#1F3A5F] text-white rounded-lg hover:bg-[#0693e3] font-semibold disabled:bg-gray-400 transition-all shadow-lg">
                {loading ? 'Generando...' : '📄 Exportar a PDF'}
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-[#1F3A5F] mb-6">Historial de Cotizaciones</h2>
            {cotizaciones.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No hay cotizaciones guardadas</p>
            ) : (
              <div className="space-y-4">
                {cotizaciones.map(cotizacion => (
                  <div key={cotizacion.id} className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all bg-gradient-to-r from-white to-blue-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-[#1F3A5F]">Cotización N° {cotizacion.numero_cotizacion}</h3>
                        <p className="text-sm text-gray-600">Cliente: {cotizacion.cliente}</p>
                        <p className="text-sm text-gray-500">Fecha: {new Date(cotizacion.fecha).toLocaleDateString('es-CL')}</p>
                        <p className="text-sm text-gray-500">Productos: {cotizacion.items.length}</p>
                        <p className="text-lg font-bold text-[#1F3A5F] mt-2">Total: ${cotizacion.total.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button onClick={() => exportToPDF(cotizacion)} className="px-4 py-2 bg-[#1F3A5F] text-white rounded-lg hover:bg-[#0693e3] text-sm font-semibold transition-all">
                          📄 Descargar PDF
                        </button>
                        <button onClick={() => cargarCotizacionForm(cotizacion)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-semibold transition-all">
                          ✏️ Editar
                        </button>
                        <button onClick={() => eliminarCotizacion(cotizacion.id!)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-semibold transition-all">
                          🗑️ Eliminar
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
