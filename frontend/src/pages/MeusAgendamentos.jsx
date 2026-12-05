/**
 * Meus agendamentos (cliente): acompanhamento do status do veículo (FR05 / HU06),
 * extrato dos serviços (HU07) e cancelamento.
 * API: GET /agendamentos e POST /agendamentos/:id/cancelar
 * A lista é atualizada sozinha a cada 10 segundos.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './MeusAgendamentos.css';

const ETAPAS = [
  { status: 'AGENDADO', rotulo: 'Agendado' },
  { status: 'VEICULO_RECEBIDO', rotulo: 'Veículo recebido' },
  { status: 'EM_AGUARDO', rotulo: 'Em aguardo' },
  { status: 'EM_SERVICO', rotulo: 'Em serviço' },
  { status: 'FINALIZADO', rotulo: 'Finalizado / aguardando retirada' }
];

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

function rotuloStatus(status) {
  if (status === 'CANCELADO') return 'Cancelado';
  return ETAPAS.find((e) => e.status === status)?.rotulo || status;
}

export function MeusAgendamentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregar = useCallback(async () => {
    try {
      setAgendamentos(await api.get('/agendamentos'));
      setErro('');
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
    const intervalo = setInterval(carregar, 10000); // atualização "em tempo real"
    return () => clearInterval(intervalo);
  }, [carregar]);

  async function cancelar(id) {
    if (!window.confirm('Cancelar este agendamento?')) return;
    setErro('');
    setSucesso('');
    try {
      await api.post(`/agendamentos/${id}/cancelar`);
      setSucesso('Agendamento cancelado.');
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="event_note" size={32} />
        <h1>Meus agendamentos</h1>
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
        <div className="card chamada">
          <p>Você ainda não tem agendamentos.</p>
          <Link to="/agendar" className="botao">
            <Icon name="calendar_add_on" />
            Agendar agora
          </Link>
        </div>
      )}

      <div className="ag-lista">
        {agendamentos.map((a) => {
          const posicao = ETAPAS.findIndex((e) => e.status === a.status);
          const cancelado = a.status === 'CANCELADO';
          const podeCancelar = a.status === 'AGENDADO' && new Date(a.datahora) > new Date();

          return (
            <article key={a.id} className="card ag-item">
              <div className="ag-item__topo">
                <div className="ag-item__titulo">
                  <strong>{formatarDataHora(a.datahora)}</strong>
                  <span className="texto-suave">
                    {a.veiculo.placa} · {a.veiculo.marca} {a.veiculo.modelo}
                  </span>
                  {a.funcionario && (
                    <span className="texto-suave">Atendimento: {a.funcionario.user.nome}</span>
                  )}
                </div>
                <span className={classeSelo(a.status)}>{rotuloStatus(a.status)}</span>
              </div>

              {!cancelado && (
                <div className="ag-etapas">
                  {ETAPAS.map((e, i) => (
                    <span
                      key={e.status}
                      className={`ag-etapa ${
                        i < posicao ? 'ag-etapa--feita' : i === posicao ? 'ag-etapa--atual' : ''
                      }`}
                    >
                      {e.rotulo}
                    </span>
                  ))}
                </div>
              )}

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

              <div className="ag-item__rodape">
                <span className="texto-suave">Tempo estimado: {a.duracaoTotalMinutos} min</span>
                                {a.status !== 'CANCELADO' &&
                  (a.pagamento?.status === 'PAGO' ? (
                    <span className="ag-selo ag-selo--finalizado">Pago</span>
                  ) : (
                    <Link to={`/pagamento/${a.id}`} className="botao">
                      <Icon name="payments" />
                      {a.pagamento?.status === 'PENDENTE' ? 'Concluir pagamento' : 'Pagar'}
                    </Link>
                  ))}
                {podeCancelar && (
                  <button type="button" className="botao botao--contorno" onClick={() => cancelar(a.id)}>
                    <Icon name="event_busy" />
                    Cancelar
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
