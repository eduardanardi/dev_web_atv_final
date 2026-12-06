const prisma = require('../config/prisma');
const HttpError = require('../utils/HttpError');
const { validarData } = require('../utils/validacao');
const { intervaloDoDia } = require('../config/horario');

/**
 * GET /api/relatorios?de=AAAA-MM-DD&ate=AAAA-MM-DD (ADMIN)
 * Faturamento (pagamentos PAGO) e serviços concluídos (agendamentos FINALIZADO) no período.
 */
async function resumo(req, res) {
  const hoje = new Date().toISOString().slice(0, 10);
  const de = req.query.de ? validarData(req.query.de, 'de') : hoje;
  const ate = req.query.ate ? validarData(req.query.ate, 'ate') : hoje;
  if (ate < de) throw new HttpError(400, '"ate" deve ser igual ou depois de "de".');

  const inicio = intervaloDoDia(de).inicio;
  const fim = intervaloDoDia(ate).fim;

  const filtroPagamento = { status: 'PAGO', data: { gte: inicio, lt: fim } };
  const filtroAgendamento = { status: 'FINALIZADO', datahora: { gte: inicio, lt: fim } };

  const [total, porMetodo, agendamentosFinalizados, quantidadeServicos, porServicoBruto] =
    await Promise.all([
      prisma.pagamento.aggregate({ where: filtroPagamento, _sum: { valor: true }, _count: true }),
      prisma.pagamento.groupBy({
        by: ['metodo'],
        where: filtroPagamento,
        _sum: { valor: true },
        _count: true
      }),
      prisma.agendamento.count({ where: filtroAgendamento }),
      prisma.agendamentoServico.count({ where: { agendamento: filtroAgendamento } }),
      prisma.agendamentoServico.groupBy({
        by: ['servicoId'],
        where: { agendamento: filtroAgendamento },
        _count: true,
        _sum: { precoCobrado: true }
      })
    ]);

  const servicos = await prisma.servico.findMany({
    where: { id: { in: porServicoBruto.map((s) => s.servicoId) } },
    select: { id: true, nome: true }
  });
  const nomes = Object.fromEntries(servicos.map((s) => [s.id, s.nome]));

  return res.json({
    periodo: { de, ate },
    faturamento: total._sum.valor ?? '0',
    pagamentosPagos: total._count,
    agendamentosFinalizados,
    quantidadeServicos,
    porMetodo: porMetodo.map((m) => ({
      metodo: m.metodo,
      quantidade: m._count,
      total: m._sum.valor ?? '0'
    })),
    porServico: porServicoBruto
      .map((s) => ({
        servicoId: s.servicoId,
        nome: nomes[s.servicoId] ?? `Serviço ${s.servicoId}`,
        quantidade: s._count,
        total: s._sum.precoCobrado ?? '0'
      }))
      .sort((a, b) => b.quantidade - a.quantidade)
  });
}

module.exports = { resumo };