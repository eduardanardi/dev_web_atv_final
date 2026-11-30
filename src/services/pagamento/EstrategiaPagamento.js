/** Contrato do padrão Strategy: toda forma de pagamento implementa realizarPagamento. */
class EstrategiaPagamento {
  // eslint-disable-next-line no-unused-vars
  realizarPagamento(valor, dados) {
    throw new Error('realizarPagamento() não implementado');
  }
}

module.exports = EstrategiaPagamento;