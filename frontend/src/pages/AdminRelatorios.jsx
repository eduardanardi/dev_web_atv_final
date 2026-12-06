/**
 * Relatórios (admin): faturamento e quantidade de serviços concluídos por período.
 * API: GET /relatorios?de=AAAA-MM-DD&ate=AAAA-MM-DD
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './AdminRelatorios.css';

const formatarPreco = (valor) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const paraIso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const diasAtras = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return paraIso(d);
};

const ROTULO_METODO = {
  PIX: 'PIX',
  CARTAO_CREDITO: 'Cartão de crédito',
  CARTAO_DEBITO: 'Cartão de débito'
};

export function AdminRelatorios() {
  const [de, setDe] = useState(diasAtras(30));
  const [ate, setAte] = useState(diasAtras(0));
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      setDados(await api.get(`/relatorios?de=${de}&ate=${ate}`));
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, [de, ate]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function atalho(dias) {
    setDe(diasAtras(dias));
    setAte(diasAtras(0));
  }

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="monitoring" size={32} />
        <h1>Relatórios</h1>
      </div>

      <div className="rel-filtros">
        <label className="campo">
          <span>De</span>
          <input type="date" value={de} onChange={(e) => setDe(e.target.value)} />
        </label>
        <label className="campo">
          <span>Até</span>
          <input type="date" value={ate} onChange={(e) => setAte(e.target.value)} />
        </label>
        <div className="rel-atalhos">
          <button type="button" className="botao botao--contorno" onClick={() => atalho(0)}>
            Hoje
          </button>
          <button type="button" className="botao botao--contorno" onClick={() => atalho(6)}>
            7 dias
          </button>
          <button type="button" className="botao botao--contorno" onClick={() => atalho(29)}>
            30 dias
          </button>
        </div>
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}
      {carregando && <p className="texto-suave">Carregando...</p>}

      {dados && !carregando && (
        <>
          <div className="rel-cards">
            <div className="card rel-card">
              <span className="texto-suave">Faturamento (pagamentos pagos)</span>
              <span className="rel-card__valor">{formatarPreco(dados.faturamento)}</span>
              <span className="texto-suave">{dados.pagamentosPagos} pagamento(s)</span>
            </div>
            <div className="card rel-card">
              <span className="texto-suave">Serviços concluídos</span>
              <span className="rel-card__valor">{dados.quantidadeServicos}</span>
              <span className="texto-suave">em {dados.agendamentosFinalizados} agendamento(s) finalizado(s)</span>
            </div>
          </div>

          <div className="card rel-bloco">
            <h3>Por serviço</h3>
            {dados.porServico.length === 0 ? (
              <p className="texto-suave">Nenhum serviço concluído no período.</p>
            ) : (
              <table className="rel-tabela">
                <thead>
                  <tr>
                    <th>Serviço</th>
                    <th>Qtd.</th>
                    <th>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {dados.porServico.map((s) => (
                    <tr key={s.servicoId}>
                      <td>{s.nome}</td>
                      <td>{s.quantidade}</td>
                      <td>{formatarPreco(s.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card rel-bloco">
            <h3>Por forma de pagamento</h3>
            {dados.porMetodo.length === 0 ? (
              <p className="texto-suave">Nenhum pagamento aprovado no período.</p>
            ) : (
              <table className="rel-tabela">
                <thead>
                  <tr>
                    <th>Forma</th>
                    <th>Qtd.</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {dados.porMetodo.map((m) => (
                    <tr key={m.metodo}>
                      <td>{ROTULO_METODO[m.metodo] || m.metodo}</td>
                      <td>{m.quantidade}</td>
                      <td>{formatarPreco(m.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}