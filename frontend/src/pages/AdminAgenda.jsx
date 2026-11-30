/**
 * Agenda (admin): abre dias e horários de funcionamento e fecha dias.
 * API: POST /agenda/lote, GET /agenda?de=&ate= e DELETE /agenda/:data
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './AdminAgenda.css';

const DIAS_SEMANA = [
  { n: 1, rotulo: 'Seg' },
  { n: 2, rotulo: 'Ter' },
  { n: 3, rotulo: 'Qua' },
  { n: 4, rotulo: 'Qui' },
  { n: 5, rotulo: 'Sex' },
  { n: 6, rotulo: 'Sáb' },
  { n: 0, rotulo: 'Dom' }
];

const HORARIOS_PADRAO = '08:00, 09:00, 10:00, 11:00, 14:00, 15:00, 16:00';

// Date local -> "AAAA-MM-DD"
const paraIso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const hojeMais = (dias) => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return paraIso(d);
};

// "2026-12-01" -> "ter, 01/12"
const diaCurto = (iso) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit'
  });
};

export function AdminAgenda() {
  const [dias, setDias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [enviando, setEnviando] = useState(false);

  const [de, setDe] = useState(hojeMais(0));
  const [ate, setAte] = useState(hojeMais(30));
  const [horariosTexto, setHorariosTexto] = useState(HORARIOS_PADRAO);
  const [diasSemana, setDiasSemana] = useState([1, 2, 3, 4, 5, 6]);

  const carregar = useCallback(async () => {
    try {
      setDias(await api.get(`/agenda?de=${hojeMais(0)}&ate=${hojeMais(120)}`));
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function alternarDiaSemana(n) {
    setDiasSemana((atual) => (atual.includes(n) ? atual.filter((x) => x !== n) : [...atual, n]));
  }

  async function abrirDias(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');

    const horarios = horariosTexto.split(/[\s,;]+/).filter(Boolean);
    if (horarios.length === 0) {
      setErro('Informe pelo menos um horário, ex: 08:00, 09:00.');
      return;
    }
    if (diasSemana.length === 0) {
      setErro('Marque pelo menos um dia da semana.');
      return;
    }

    setEnviando(true);
    try {
      const r = await api.post('/agenda/lote', { de, ate, horarios, diasSemana });
      setSucesso(`${r.diasAbertos} dia(s) aberto(s) com ${r.horarios.length} horário(s) cada.`);
      await carregar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function fecharDia(data) {
    if (!window.confirm(`Fechar o dia ${diaCurto(data)}?`)) return;
    setErro('');
    setSucesso('');
    try {
      await api.delete(`/agenda/${data}`);
      setSucesso('Dia fechado.');
      await carregar();
    } catch (err) {
      setErro(err.message); // ex: existem agendamentos ativos nesse dia
    }
  }

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="calendar_month" size={32} />
        <h1>Agenda</h1>
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}
      {sucesso && <p className="texto-suave">{sucesso}</p>}

      <form className="card agenda-bloco agenda-form" onSubmit={abrirDias}>
        <h3>Abrir dias de atendimento</h3>

        <div className="agenda-form__datas">
          <label className="campo">
            <span>De</span>
            <input type="date" value={de} onChange={(e) => setDe(e.target.value)} required />
          </label>
          <label className="campo">
            <span>Até</span>
            <input type="date" value={ate} onChange={(e) => setAte(e.target.value)} required />
          </label>
        </div>

        <div>
          <span>Dias da semana</span>
          <div className="agenda-chips">
            {DIAS_SEMANA.map((d) => (
              <button
                key={d.n}
                type="button"
                className={`agenda-chip ${diasSemana.includes(d.n) ? 'agenda-chip--marcado' : ''}`}
                onClick={() => alternarDiaSemana(d.n)}
              >
                {d.rotulo}
              </button>
            ))}
          </div>
        </div>

        <label className="campo">
          <span>Horários de início (separados por vírgula)</span>
          <input value={horariosTexto} onChange={(e) => setHorariosTexto(e.target.value)} required />
          <small>Formato HH:MM. Dias já abertos no período têm os horários substituídos.</small>
        </label>

        <div>
          <button type="submit" className="botao" disabled={enviando}>
            <Icon name="event_available" />
            {enviando ? 'Abrindo...' : 'Abrir dias'}
          </button>
        </div>
      </form>

      <div className="card agenda-bloco">
        <h3>Dias abertos (próximos 120 dias)</h3>
        {carregando && <p className="texto-suave">Carregando...</p>}
        {!carregando && dias.length === 0 && <p className="texto-suave">Nenhum dia aberto ainda.</p>}

        <div className="agenda-dias">
          {dias.map((d) => (
            <article key={d.data} className="card agenda-dia">
              <div className="agenda-dia__topo">
                <strong>{diaCurto(d.data)}</strong>
                <button type="button" className="botao botao--contorno" onClick={() => fecharDia(d.data)}>
                  <Icon name="event_busy" />
                  Fechar
                </button>
              </div>
              <span className="agenda-dia__horarios">{d.horarios.join(' · ')}</span>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}