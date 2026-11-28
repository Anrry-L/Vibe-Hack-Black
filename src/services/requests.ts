import { updateDB, uid } from '../store/db'
import type { RequestStatus, RequestType, User } from '../types'
import { getPlan } from '../config/plans'

export function acceptsQuotes(producer: User) {
  return !!getPlan(producer.producer?.plan)?.limits.canReceiveQuotes
}

/** Pedido de interesse ou orçamento: a ponte entre visibilidade e renda. */
export function createRequest(
  from: User,
  producer: User,
  input: { type: RequestType; service: string; message: string; preferredDate?: string },
) {
  const type: RequestType = input.type === 'orcamento' && !acceptsQuotes(producer) ? 'interesse' : input.type
  updateDB((db) => {
    db.requests.unshift({
      id: uid('rq'),
      producerId: producer.id,
      fromUserId: from.id,
      type,
      service: input.service,
      message: input.message.trim(),
      preferredDate: input.preferredDate || undefined,
      status: 'novo',
      createdAt: new Date().toISOString(),
    })
  })
}

export function replyRequest(producerId: string, requestId: string, reply: string, status: RequestStatus = 'respondido') {
  updateDB((db) => {
    const r = db.requests.find((x) => x.id === requestId && x.producerId === producerId)
    if (r) {
      r.reply = reply.trim() || r.reply
      r.status = status
    }
  })
}
