import { parseStages, pendingPayments, scopeOf, type Stage } from './payment-stages';

export type TransportStatus = 'Comprado' | 'A caminho' | 'Na GOM' | 'Em casa';

function finalShippingPaid(stages: Stage[]) {
  return scopeOf(stages) === 'nacional'
    ? stages.some((stage) => stage.kind === 'frete_nac' && stage.paid)
    : stages.some((stage) => stage.kind === 'frete2' && stage.paid);
}

/** Financial milestones estimate shipping; only manual receipt confirmation means Em casa. */
export function transportStatus(raw: unknown, receivedAt?: string | null): TransportStatus {
  const stages = parseStages(raw);
  const has = (kind: string) => stages.some((s) => s.kind === kind);
  const paid = (kind: string) => stages.some((s) => s.kind === kind && s.paid);

  if (finalShippingPaid(stages)) return receivedAt ? 'Em casa' : 'A caminho';

  if (scopeOf(stages) === 'nacional') {
    if (paid('frete_gom')) return 'Na GOM';
    if (has('frete_nac') || has('frete_gom')) return 'A caminho';
  } else {
    if (paid('taxa')) return 'Na GOM';
    if (has('frete1') || has('frete2')) return 'A caminho';
  }
  return 'Comprado';
}

/** Receiving requires a fully paid item and its final shipping charge. */
export function canConfirmReceipt(item: {
  amount: number;
  due_date: string | null;
  item_paid: boolean;
  stages: unknown;
  received_at?: string | null;
}) {
  return !item.received_at && pendingPayments(item).length === 0 && finalShippingPaid(parseStages(item.stages));
}
