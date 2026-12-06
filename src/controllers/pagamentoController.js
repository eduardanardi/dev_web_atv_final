const prisma = require('../config/prisma');
const HttpError = require('../utils/HttpError');
const { exigirCampos, parseId } = require('../utils/validacao');
const { ContextoPagamento, estrategiaPara } = require('../services/pagamento');

const incluirDono = { veiculo: { select: { cliente: { select: { userId: true } } } }, pagamento: true };

/** Agendamento existente e, se for cliente, que seja dele (404 para não revelar o de outros) */
async function agendamentoComAcesso(id, usuario) {
  const ag = await prisma.agendamento.findUnique({ where: { id }, include: incluirDono });
  if (!ag || (usuario.perfil === 'CLIENTE' && ag.veiculo.cliente.userId !== usuario.id)) {
    throw new HttpError(404, 'Agendamento não encontrado.');
  }
  return ag;
}

/**
 * POST /api/pagamentos (CLIENTE, ADMIN)
 * Body: { agendamentoId, metodo: "PIX" | "CARTAO_CREDITO" | "CARTAO_DEBITO", cartao?: { numero } }
 * O valor vem SEMPRE do banco. Retentativa após FALHOU atualiza o mesmo registro.
 */
async function criar(req, res) {
  const { agendamentoId, metodo, cartao } = req.body ?? {};
  exigirCampos({ agendamentoId, metodo });

  const estrategia = estrategiaPara(metodo);
  if (!estrategia) throw new HttpError(400, 'metodo deve ser PIX, CARTAO_CREDITO ou CARTAO_DEBITO.');

  const ag = await agendamentoComAcesso(parseId(agendamentoId, 'agendamentoId'), req.usuario);
  if (ag.status === 'CANCELADO') throw new HttpError(409, 'Agendamento cancelado não pode ser pago.');
  if (ag.pagamento?.status === 'PAGO') throw new HttpError(409, 'Este agendamento já está pago.');

  const contexto = new ContextoPagamento();
  contexto.definirEstrategia(estrategia);
  const resultado = contexto.processar(Number(ag.valorTotal), { numero: cartao?.numero });

  const dados = {
    valor: ag.valorTotal,
    metodo,
    status: resultado.status,
    transacaoId: resultado.transacaoId,
    codigoPix: resultado.codigoPix ?? null,
    data: new Date()
  };
  const pagamento = await prisma.pagamento.upsert({
    where: { agendamentoId: ag.id },
    update: dados,
    create: { ...dados, agendamentoId: ag.id }
  });
  return res.status(201).json(pagamento);
}

/** POST /api/pagamentos/:id/confirmar (CLIENTE, ADMIN) — simula a compensação do PIX */
async function confirmar(req, res) {
  const pagamento = await prisma.pagamento.findUnique({ where: { id: parseId(req.params.id) } });
  if (!pagamento) throw new HttpError(404, 'Pagamento não encontrado.');
  await agendamentoComAcesso(pagamento.agendamentoId, req.usuario);

  if (pagamento.metodo !== 'PIX' || pagamento.status !== 'PENDENTE') {
    throw new HttpError(409, 'Só é possível confirmar um PIX pendente.');
  }
  const pago = await prisma.pagamento.update({
    where: { id: pagamento.id },
    data: { status: 'PAGO', data: new Date() }
  });
  return res.json(pago);
}

/** GET /api/pagamentos/agendamento/:id — pagamento do agendamento (ou null) */
async function buscarPorAgendamento(req, res) {
  const ag = await agendamentoComAcesso(parseId(req.params.id), req.usuario);
  return res.json(ag.pagamento);
}

module.exports = { criar, confirmar, buscarPorAgendamento };