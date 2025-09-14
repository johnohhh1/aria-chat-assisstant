import OpenAI from 'openai'

export const runtime = 'nodejs'

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
const ASSISTANT_ID = process.env.ASSISTANT_ID

type RunStatus = 'queued' | 'in_progress' | 'completed' | 'requires_action' | 'expired' | 'failed' | 'cancelling' | 'cancelled'

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function POST(req: Request) {
  try {
    if (!ASSISTANT_ID) {
      throw new Error('ASSISTANT_ID env var is not set')
    }

    const body = await req.json() as { message?: string; threadId?: string }
    const userMessage = (body?.message || '').toString()
    let threadId = body?.threadId?.toString() || ''

    if (!userMessage) {
      return new Response(JSON.stringify({ error: 'No message provided' }), { status: 400 })
    }

    // Create a thread if not provided
    if (!threadId) {
      const thread = await client.beta.threads.create({})
      threadId = thread.id
    }

    // Add user message to thread
    await client.beta.threads.messages.create(threadId, {
      role: 'user',
      content: userMessage
    })

    // Run the assistant on the thread
    const run = await client.beta.threads.runs.create(threadId, {
      assistant_id: ASSISTANT_ID
    })

    // Poll until the run is completed (simple + reliable for Vercel serverless)
    let status: RunStatus = 'queued'
    while (true) {
      const r = await client.beta.threads.runs.retrieve(threadId, run.id)
      status = r.status as RunStatus
      if (status === 'completed' || status === 'failed' || status === 'cancelled' || status === 'expired') break
      await sleep(800)
    }

    if (status !== 'completed') {
      return new Response(JSON.stringify({ threadId, error: `Run status: ${status}` }), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      })
    }

    // Get the latest assistant message
    const list = await client.beta.threads.messages.list(threadId, { order: 'desc', limit: 10 })
    const assistantMsg = list.data.find(m => m.role === 'assistant')
    let reply = 'No reply'
    if (assistantMsg) {
      // Each message can have multiple content parts; concatenate text parts
      const parts = assistantMsg.content?.map((c: any) => {
        if (c.type === 'text') return c.text?.value || ''
        return ''
      }).filter(Boolean) || []
      reply = parts.join('\n')
    }

    return new Response(JSON.stringify({ threadId, reply }), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Error' }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    })
  }
}
