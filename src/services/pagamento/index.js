const PagamentoPix = require('./PagamentoPix');
const PagamentoCartao = require('./PagamentoCartao');

/** Contexto do Strategy (a classe "Pagamento" do diagrama). */
class ContextoPagamento {
  definirEstrategia(estrategia) {
    this.estrategia = estrategia;
  }

  processar(valor, dados) {
    return this.estrategia.realizarPagamento(valor, dados);
  }
}

const ESTRATEGIAS = {
  PIX: PagamentoPix,
  CARTAO_CREDITO: PagamentoCartao,
  CARTAO_DEBITO: PagamentoCartao
};

/** Devolve a estratégia do método ou null se o método não existir. */
function estrategiaPara(metodo) {
  const Classe = ESTRATEGIAS[metodo];
  return Classe ? new Classe() : null;
}

module.exports = { ContextoPagamento, estrategiaPara };