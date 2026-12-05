/**
 * Agendamentos (admin): visão geral de todos os agendamentos,
 * com filtro por dia e status, avanço de status e cancelamento.
 * API: GET /agendamentos?data=&status=, POST /agendamentos/:id/avancar e /cancelar
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './AdminAgendamentos.css';
import './MeusAgendamentos.css'; // reaproveita ag-lista, ag-selo e ag-extrato

const FLUXO = ['AGENDADO', 'VEICULO_RECEBIDO', 'EM_AGUARDO', 'EM_SERVICO', 'FINALIZADO'];

const ROTULOS = {
  AGENDADO: 'Agendado',
  VEICULO_RECEBIDO: 'Veículo recebido',
  EM_AGUARDO: 'Em aguardo',
  EM_SERVICO: 'Em serviço',
  FINALIZADO: 'Finalizado / aguardando retirada',
  CANCELADO: 'Cancelado'
};

const formatarPreco = (valor) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatarDataHora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo'
  });

function classeSelo(status) {
  if (status === 'FINALIZADO') return 'ag-selo ag-selo--finalizado';
  if (status === 'CANCELADO') return 'ag-selo ag-selo--cancelado';
  return 'ag-selo';
}

export function AdminAgendamentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [data, setData] = useState('');
  const [status, setStatus] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregar = useCallback(async () => {
    const params = new URLSearchParams();
    if (data) params.set('data', data);
    if (status) params.set('status', status);
    const consulta = params.toString();
    try {
      setAgendamentos(await api.get(`/agendamentos${consulta ? `?${consulta}` : ''}`));
      setErro('');
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, [data, status]);

  useEffect(() => {
    setCarregando(true);
    carregar();
    const intervalo = setInterval(carregar, 15000);
    return () => clearInterval(intervalo);
  }, [carregar]);

  async function executar(acao, id, mensagem) {
    setErro('');
    setSucesso('');
    try {
      await api.post(`/agendamentos/${id}/${acao}`);
      setSucesso(mensagem);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  function cancelar(id) {
    if (window.confirm('Cancelar este agendamento? O horário será liberado.')) {
      executar('cancelar', id, 'Agendamento cancelado.');
    }
  }

  const ativos = agendamentos.filter((a) => a.status !== 'CANCELADO');
  const faturamentoPrevisto = ativos.reduce((soma, a) => soma + Number(a.valorTotal), 0);
  const finalizados = agendamentos.filter((a) => a.status === 'FINALIZADO').length;

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="event_note" size={32} />
        <h1>Agendamentos</h1>
      </div>

      <div className="adm-filtros">
        <label className="campo">
          <span>Dia</span>
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <label className="campo">
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos</option>
            {Object.entries(ROTULOS).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="botao botao--contorno"
          onClick={() => {
            setData('');
            setStatus('');
          }}
        >
          Limpar filtros
        </button>
      </div>

      <div className="adm-resumo">
        <span>{agendamentos.length} agendamento(s)</span>
        <span>{finalizados} finalizado(s)</span>
        <span>Valor dos não cancelados: {formatarPreco(faturamentoPrevisto)}</span>
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}
      {sucesso && <p className="texto-suave">{sucesso}</p>}

      {carregando && <p className="texto-suave">Carregando...</p>}
      {!carregando && agendamentos.length === 0 && (
        <p className="texto-suave">Nenhum agendamento encontrado com esses filtros.</p>
      )}

      <div className="ag-lista">
        {agendamentos.map((a) => {
          const posicao = FLUXO.indexOf(a.status);
          const proximo = posicao >= 0 && posicao < FLUXO.length - 1 ? FLUXO[posicao + 1] : null;
          const podeCancelar = a.status !== 'FINALIZADO' && a.status !== 'CANCELADO';

          return (
            <article key={a.id} className="card adm-item">
              <div className="adm-item__topo">
                <div className="ag-item__titulo">
                  <strong>{formatarDataHora(a.datahora)}</strong>
                  <span className="texto-suave">
                    {a.veiculo.placa} · {a.veiculo.marca} {a.veiculo.modelo}
                  </span>
                  <span className="texto-suave">
                    Cliente: {a.veiculo.cliente.user.nome} · {a.veiculo.cliente.telefone}
                  </span>
                  <span className="texto-suave">
                    Funcionário: {a.funcionario ? a.funcionario.user.nome : 'não atribuído'}
                  </span>
                                    <span className="texto-suave">
                    Pagamento:{' '}
                    {{ PAGO: 'Pago', PENDENTE: 'Pendente', FALHOU: 'Recusado' }[a.pagamento?.status] ||
                      'Sem pagamento'}
                  </span>
                </div>
                <span className={classeSelo(a.status)}>{ROTULOS[a.status] || a.status}</span>
              </div>

              <div>
                {a.itens.map((item) => (
                  <div key={item.servico.id} className="ag-extrato__linha">
                    <span>{item.servico.nome}</span>
                    <span>{formatarPreco(item.precoCobrado)}</span>
                  </div>
                ))}
                <div className="ag-extrato__linha ag-extrato__total">
                  <span>Total</span>
                  <span>{formatarPreco(a.valorTotal)}</span>
                </div>
              </div>

              {a.observacoes && <span className="texto-suave">Obs.: {a.observacoes}</span>}

              {(proximo || podeCancelar) && (
                <div className="adm-item__acoes">
                  {proximo && (
                    <button
                      type="button"
                      className="botao"
                      onClick={() => executar('avancar', a.id, 'Status atualizado.')}
                    >
                      <Icon name="arrow_forward" />
                      Avançar para: {ROTULOS[proximo]}
                    </button>
                  )}
                  {podeCancelar && (
                    <button type="button" className="botao botao--contorno" onClick={() => cancelar(a.id)}>
                      <Icon name="event_busy" />
                      Cancelar
                    </button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
