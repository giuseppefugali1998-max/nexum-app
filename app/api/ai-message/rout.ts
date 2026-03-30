import { NextResponse } from 'next/server'
import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const nome = body?.nome || 'contatto'
    const status = body?.status || 'nessuno'
    const note = body?.note || ''
    const interest = body?.interest ?? 'non specificato'

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY mancante in .env.local' },
        { status: 500 }
      )
    }

    const prompt = `
Sei un assistente commerciale.
Scrivi un breve messaggio WhatsApp in italiano, naturale, professionale e diretto.

Dati contatto:
- Nome: ${nome}
- Status: ${status}
- Interest: ${interest}
- Note: ${note}

Regole:
- massimo 80 parole
- niente emoji
- niente elenco puntato
- niente intestazioni
- tono umano e concreto
- chiudi con una call to action leggera

Restituisci solo il testo del messaggio.
`

    const response = await client.responses.create({
      model: 'gpt-5.4-mini',
      input: prompt,
    })

    return NextResponse.json({
      message: response.output_text,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Errore generazione messaggio AI' },
      { status: 500 }
    )
  }
}