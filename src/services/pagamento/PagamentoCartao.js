const EstrategiaPagamento = require('./EstrategiaPagamento');
const HttpError = require('../../utils/HttpError');

/**
 * Cartão fictício (crédito e débito).
 * Qualquer número válido (13 a 19 dígitos) é aprovado, exceto os terminados em 0000 (recusados).
 * O número NUNCA é salvo: serve só para decidir aprovado ou recusado.
 */
class PagamentoCartao extends EstrategiaPagamento {
  realizarPagamento(valor, { numero } = {}) {
    const digitos = String(numero ?? '').replace(/\D/g, '');
    if (digitos.length < 13 || digitos.length > 19) {
      throw new HttpError(400, 'Número do cartão inválido.');
    }
    const aprovado = !digitos.endsWith('0000');
    return {
      status: aprovado ? 'PAGO' : 'FALHOU',
      transacaoId: `CARD-${Date.now()}`
    };
  }
}

module.exports = PagamentoCartao;