/**
 * Pagamento fictício (FR08 / HU07 / Caso de Uso 2): PIX ou cartão.
 * API: GET /agendamentos/:id, GET /pagamentos/agendamento/:id,
 *      POST /pagamentos e POST /pagamentos/:id/confirmar
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './MeusAgendamentos.css';
import './Pagamento.css';

const METODOS = [
  { valor: 'PIX', rotulo: 'PIX', icone: 'qr_code_2' },
  { valor: 'CARTAO_CREDITO', rotulo: 'Cartão de crédito', icone: 'credit_card' },
  { valor: 'CARTAO_DEBITO', rotulo: 'Cartão de débito', icone: 'credit_card' }
];

const formatarPreco = (valor) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function Pagamento() {
  const { id } = useParams();
  const [ag, setAg] = useState(null);
  const [pag, setPag] = useState(null);
  const [metodo, setMetodo] = useState('PIX');
  const [cartao, setCartao] = useState({ numero: '', validade: '', cvv: '' });
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [copiado, setCopiado] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const [a, p] = await Promise.all([
        api.get(`/agendamentos/${id}`),
        api.get(`/pagamentos/agendamento/${id}`)
      ]);
      setAg(a);
      setPag(p);
      if (p?.status === 'PENDENTE') setMetodo(p.metodo);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const alterarCartao = (campo) => (e) => setCartao({ ...cartao, [campo]: e.target.value });

  async function pagar(e) {
    e?.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const body = { agendamentoId: Number(id), metodo };
      if (metodo !== 'PIX') body.cartao = { numero: cartao.numero }; // só o número, que não é salvo
      const resultado = await api.post('/pagamentos', body);
      setPag(resultado);
      if (resultado.status === 'FALHOU') {
        setErro('Pagamento recusado pela operadora. Tente outro cartão ou use PIX.');
      }
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function simularPix() {
    setErro('');
    setEnviando(true);
    try {
      setPag(await api.post(`/pagamentos/${pag.id}/confirmar`));
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(pag.codigoPix);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem permissão de área de transferência: ignora */
    }
  }

  if (carregando) return <p className="texto-suave">Carregando...</p>;

  if (!ag) {
    return (
      <div className="pagina">
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro || 'Agendamento não encontrado.'}
        </div>
      </div>
    );
  }

  const pago = pag?.status === 'PAGO';
  const pixPendente = pag?.status === 'PENDENTE' && pag.metodo === 'PIX' && metodo === 'PIX';

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="payments" size={32} />
        <h1>Pagamento</h1>
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}

      <div className="card pag-bloco">
        <h3>Resumo</h3>
        <div>
          {ag.itens.map((item) => (
            <div key={item.servico.id} className="ag-extrato__linha">
              <span>{item.servico.nome}</span>
              <span>{formatarPreco(item.precoCobrado)}</span>
            </div>
          ))}
          <div className="ag-extrato__linha ag-extrato__total">
            <span>Total</span>
            <span>{formatarPreco(ag.valorTotal)}</span>
          </div>
        </div>
      </div>

      {pago ? (
        <div className="card pag-sucesso">
          <Icon name="check_circle" size={56} />
          <h2>Pagamento aprovado!</h2>
          <p>Transação {pag.transacaoId}</p>
          <Link to="/meus-agendamentos" className="botao botao--grande">
            <Icon name="track_changes" />
            Acompanhar meu veículo
          </Link>
        </div>
      ) : (
        <>
          <div className="card pag-bloco">
            <h3>Forma de pagamento</h3>
            <div className="pag-metodos">
              {METODOS.map((m) => (
                <button
                  key={m.valor}
                  type="button"
                  className={`pag-metodo ${metodo === m.valor ? 'pag-metodo--marcado' : ''}`}
                  onClick={() => {
                    setMetodo(m.valor);
                    setErro('');
                  }}
                >
                  <Icon name={m.icone} />
                  {m.rotulo}
                </button>
              ))}
            </div>

            {metodo === 'PIX' && !pixPendente && (
              <div>
                <button type="button" className="botao" disabled={enviando} onClick={pagar}>
                  <Icon name="qr_code_2" />
                  {enviando ? 'Gerando...' : 'Gerar código PIX'}
                </button>
              </div>
            )}

            {pixPendente && (
              <>
                <p className="texto-suave">
                  Código PIX fictício. Aguardando compensação (status: pendente).
                </p>
                <div className="pag-pix">{pag.codigoPix}</div>
                <div className="pag-acoes">
                  <button type="button" className="botao botao--contorno" onClick={copiar}>
                    <Icon name="content_copy" />
                    {copiado ? 'Copiado!' : 'Copiar código'}
                  </button>
                  <button type="button" className="botao" disabled={enviando} onClick={simularPix}>
                    <Icon name="check" />
                    {enviando ? 'Confirmando...' : 'Simular pagamento'}
                  </button>
                </div>
              </>
            )}

            {metodo !== 'PIX' && (
              <form className="pag-cartao" onSubmit={pagar}>
                <div className="pag-cartao__grade">
                  <label className="campo">
                    <span>Número do cartão</span>
                    <input
                      value={cartao.numero}
                      onChange={alterarCartao('numero')}
                      placeholder="4111 1111 1111 1111"
                      inputMode="numeric"
                      maxLength={23}
                      autoComplete="off"
                      required
                    />
                  </label>
                  <label className="campo">
                    <span>Validade</span>
                    <input
                      value={cartao.validade}
                      onChange={alterarCartao('validade')}
                      placeholder="MM/AA"
                      maxLength={5}
                      autoComplete="off"
                      required
                    />
                  </label>
                  <label className="campo">
                    <span>CVV</span>
                    <input
                      value={cartao.cvv}
                      onChange={alterarCartao('cvv')}
                      placeholder="123"
                      maxLength={4}
                      autoComplete="off"
                      required
                    />
                  </label>
                </div>
                <small className="texto-suave">
                  Ambiente de teste: qualquer número é aprovado, exceto os terminados em 0000.
                </small>
                <div style={{ marginTop: '1rem' }}>
                  <button type="submit" className="botao" disabled={enviando}>
                    <Icon name="lock" />
                    {enviando ? 'Processando...' : `Pagar ${formatarPreco(ag.valorTotal)}`}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div>
            <Link to="/meus-agendamentos" className="botao botao--contorno">
              Pagar depois
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
