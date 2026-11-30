const EstrategiaPagamento = require('./EstrategiaPagamento');

/** PIX fictício: gera um "copia e cola" falso e fica PENDENTE até a compensação. */
class PagamentoPix extends EstrategiaPagamento {
  realizarPagamento(valor) {
    const transacaoId = `PIX-${Date.now()}`;
    return {
      status: 'PENDENTE',
      transacaoId,
      codigoPix: `00020126FICTICIO5204000053039865406${valor.toFixed(2)}5802BR6009LAVAJATO62${transacaoId}`
    };
  }
}

module.exports = PagamentoPix;