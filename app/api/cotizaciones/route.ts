import { NextRequest, NextResponse } from 'next/server'

// Simulated in-memory storage (will reset on redeploy, but works for testing)
let cotizaciones: any[] = []

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json({ cotizaciones })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()

    if (data.id) {
      // Update existing
      cotizaciones = cotizaciones.map(c => c.id === data.id ? data : c)
    } else {
      // Create new
      data.id = Date.now().toString()
      cotizaciones.unshift(data)
    }

    return NextResponse.json({ success: true, cotizacion: data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'ID required' }, { status: 400 })
    }

    cotizaciones = cotizaciones.filter(c => c.id !== id)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
