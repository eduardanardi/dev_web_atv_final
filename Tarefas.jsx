/**
 * Minhas tarefas (funcionário): lista de agendamentos do dia (HU05)
 * e botão de um clique para avançar o status (FR06).
 * API: GET /agendamentos?data=AAAA-MM-DD e POST /agendamentos/:id/avancar
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './Tarefas.css';
import './MeusAgendamentos.css'; // reaproveita o selo de status (ag-selo)

const FLUXO = ['AGENDADO', 'VEICULO_RECEBIDO', 'EM_AGUARDO', 'EM_SERVICO', 'FINALIZADO'];

const ROTULOS = {
  AGENDADO: 'Agendado',
  VEICULO_RECEBIDO: 'Veículo recebido',
  EM_AGUARDO: 'Em aguardo',
  EM_SERVICO: 'Em serviço',
  FINALIZADO: 'Finalizado / aguardando retirada',
  CANCELADO: 'Cancelado'
};

const hojeIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const horaDe = (iso) =>
  new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo'
  });

function classeSelo(status) {
  if (status === 'FINALIZADO') return 'ag-selo ag-selo--finalizado';
  if (status === 'CANCELADO') return 'ag-selo ag-selo--cancelado';
  return 'ag-selo';
}

export function Tarefas() {
  const [data, setData] = useState(hojeIso());
  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [avancando, setAvancando] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setTarefas(await api.get(`/agendamentos?data=${data}`));
      setErro('');
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, [data]);

  useEffect(() => {
    setCarregando(true);
    carregar();
    const intervalo = setInterval(carregar, 10000);
    return () => clearInterval(intervalo);
  }, [carregar]);

  async function avancar(id) {
    setErro('');
    setAvancando(id);
    try {
      await api.post(`/agendamentos/${id}/avancar`);
      await carregar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setAvancando(null);
    }
  }

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="checklist" size={32} />
        <h1>Minhas tarefas</h1>
      </div>

      <div className="tarefas-filtro">
        <label className="campo">
          <span>Dia</span>
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <button type="button" className="botao botao--contorno" onClick={() => setData(hojeIso())}>
          Hoje
        </button>
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}

      {carregando && <p className="texto-suave">Carregando...</p>}
      {!carregando && tarefas.length === 0 && (
        <p className="texto-suave">Nenhuma tarefa para este dia.</p>
      )}

      <div className="ag-lista">
        {tarefas.map((t) => {
          const posicao = FLUXO.indexOf(t.status);
          const proximo = posicao >= 0 && posicao < FLUXO.length - 1 ? FLUXO[posicao + 1] : null;

          return (
            <article key={t.id} className="card tarefa">
              <div className="tarefa__topo">
                <div>
                  <span className="tarefa__hora">{horaDe(t.datahora)}</span>
                  <div>
                    <strong>
                      {t.veiculo.placa} · {t.veiculo.marca} {t.veiculo.modelo}
                    </strong>
                  </div>
                  <span className="texto-suave">
                    Cliente: {t.veiculo.cliente.user.nome} · {t.veiculo.cliente.telefone}
                  </span>
                </div>
                <span className={classeSelo(t.status)}>{ROTULOS[t.status] || t.status}</span>
              </div>

              <div className="tarefa__servicos">
                {t.itens.map((i) => (
                  <span key={i.servico.id}>• {i.servico.nome}</span>
                ))}
                <span className="texto-suave">Tempo estimado: {t.duracaoTotalMinutos} min</span>
                {t.observacoes && <span className="texto-suave">Obs.: {t.observacoes}</span>}
              </div>

              {proximo && (
                <div>
                  <button
                    type="button"
                    className="botao"
                    disabled={avancando === t.id}
                    onClick={() => avancar(t.id)}
                  >
                    <Icon name="arrow_forward" />
                    {avancando === t.id ? 'Atualizando...' : `Avançar para: ${ROTULOS[proximo]}`}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
