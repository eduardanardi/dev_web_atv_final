/**
 * Agendar (cliente) — Caso de Uso 1, RF01 / FR02 / HU04, em 3 passos (RNF04):
 *   1. veículo + serviços (carrinho)  2. dia + horário livre  3. resumo e confirmação
 * API: GET /veiculos, /servicos, /agenda, /agenda/:data/disponiveis e POST /agendamentos
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './Agendar.css';

const formatarPreco = (valor) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatarDuracao = (minutos) =>
  minutos < 60 ? `${minutos} min` : `${Math.floor(minutos / 60)}h${minutos % 60 ? ` ${minutos % 60}min` : ''}`;

// "2026-12-01" -> Date local (evita erro de fuso horário)
const paraDate = (iso) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
};
const diaCurto = (iso) =>
  paraDate(iso).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
const diaLongo = (iso) =>
  paraDate(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

export function Agendar() {
  const navigate = useNavigate();

  const [passo, setPasso] = useState(1);
  const [veiculos, setVeiculos] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [dias, setDias] = useState([]);
  const [horarios, setHorarios] = useState([]);

  const [placa, setPlaca] = useState('');
  const [servicoIds, setServicoIds] = useState([]);
  const [data, setData] = useState('');
  const [horario, setHorario] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const [carregando, setCarregando] = useState(true);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  // Carrega veículos, serviços e os dias abertos na agenda
  useEffect(() => {
    Promise.all([api.get('/veiculos'), api.get('/servicos'), api.get('/agenda')])
      .then(([v, s, d]) => {
        setVeiculos(v);
        setServicos(s);
        setDias(d);
        if (v.length === 1) setPlaca(v[0].placa);
      })
      .catch((err) => setErro(err.message))
      .finally(() => setCarregando(false));
  }, []);

  const escolhidos = servicos.filter((s) => servicoIds.includes(s.id));
  const valorTotal = escolhidos.reduce((soma, s) => soma + Number(s.preco), 0);
  const duracaoTotal = escolhidos.reduce((soma, s) => soma + s.duracaoMinutos, 0);
  const veiculo = veiculos.find((v) => v.placa === placa);

  function limparDataEHorario() {
    setData('');
    setHorario('');
    setHorarios([]);
  }

  function alternarServico(id) {
    setServicoIds((atual) => (atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]));
    limparDataEHorario(); // a duração mudou, então os horários livres também mudam
  }

  async function carregarHorarios(dia) {
    setCarregandoHorarios(true);
    setErro('');
    try {
      const r = await api.get(`/agenda/${dia}/disponiveis?servicoIds=${servicoIds.join(',')}`);
      setHorarios(r.horarios);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregandoHorarios(false);
    }
  }

  function escolherDia(dia) {
    setData(dia);
    setHorario('');
    setHorarios([]);
    carregarHorarios(dia);
  }

  async function confirmar() {
    setErro('');
    setEnviando(true);
    try {
      const criado = await api.post('/agendamentos', {
        veiculoPlaca: placa,
        data,
        horario,
        servicoIds,
        observacoes: observacoes.trim() || undefined
      });
      navigate(`/pagamento/${criado.id}`, { replace: true });
    } catch (err) {
      setErro(err.message);
      if (err.status === 409) {
        // alguém pegou o horário antes: volta para escolher outro
        setHorario('');
        setPasso(2);
        carregarHorarios(data);
      }
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) return <p className="texto-suave">Carregando...</p>;

  // Sem veículo não dá para agendar
  if (veiculos.length === 0) {
    return (
      <div className="pagina">
        <div className="pagina__titulo">
          <Icon name="calendar_add_on" size={32} />
          <h1>Agendar</h1>
        </div>
        <div className="card chamada">
          <p>Para agendar, primeiro cadastre o seu veículo.</p>
          <Link to="/meus-veiculos" className="botao">
            <Icon name="directions_car" />
            Cadastrar veículo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="calendar_add_on" size={32} />
        <h1>Agendar</h1>
      </div>

      <div className="passos">
        {['1. Serviços', '2. Data e horário', '3. Confirmar'].map((rotulo, i) => (
          <span key={rotulo} className={`passos__item ${passo === i + 1 ? 'passos__item--ativo' : ''}`}>
            {rotulo}
          </span>
        ))}
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}

      {/* ===== PASSO 1: veículo e serviços ===== */}
      {passo === 1 && (
        <>
          <div className="card agendar-bloco">
            <h3>Qual veículo?</h3>
            <div className="opcoes">
              {veiculos.map((v) => (
                <button
                  key={v.placa}
                  type="button"
                  className={`opcao ${placa === v.placa ? 'opcao--marcada' : ''}`}
                  onClick={() => setPlaca(v.placa)}
                >
                  <strong>{v.placa}</strong>
                  <span className="texto-suave">
                    {v.marca} {v.modelo} · {v.ano}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="card agendar-bloco">
            <h3>Quais serviços?</h3>
            {servicos.length === 0 && <p className="texto-suave">Nenhum serviço disponível.</p>}
            <div className="opcoes">
              {servicos.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`opcao ${servicoIds.includes(s.id) ? 'opcao--marcada' : ''}`}
                  onClick={() => alternarServico(s.id)}
                >
                  <strong>{s.nome}</strong>
                  <span className="texto-suave">{s.descricao}</span>
                  <span className="opcao__preco">{formatarPreco(s.preco)}</span>
                  <span className="texto-suave">{formatarDuracao(s.duracaoMinutos)}</span>
                </button>
              ))}
            </div>
            {escolhidos.length > 0 && (
              <p>
                <strong>{escolhidos.length}</strong> selecionado(s) · {formatarDuracao(duracaoTotal)} ·{' '}
                <span className="resumo__total">{formatarPreco(valorTotal)}</span>
              </p>
            )}
          </div>

          <div className="agendar-acoes">
            <span />
            <button
              type="button"
              className="botao botao--grande"
              disabled={!placa || servicoIds.length === 0}
              onClick={() => {
                setErro('');
                setPasso(2);
              }}
            >
              Escolher horário
              <Icon name="arrow_forward" />
            </button>
          </div>
        </>
      )}

      {/* ===== PASSO 2: dia e horário ===== */}
      {passo === 2 && (
        <>
          <div className="card agendar-bloco">
            <h3>Escolha o dia</h3>
            {dias.length === 0 ? (
              <p className="texto-suave">
                Nenhum dia aberto na agenda nos próximos 30 dias. Peça ao estabelecimento para abrir a agenda.
              </p>
            ) : (
              <div className="chips">
                {dias.map((d) => (
                  <button
                    key={d.data}
                    type="button"
                    className={`chip ${data === d.data ? 'chip--marcado' : ''}`}
                    onClick={() => escolherDia(d.data)}
                  >
                    {diaCurto(d.data)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {data && (
            <div className="card agendar-bloco">
              <h3>Horários livres em {diaCurto(data)}</h3>
              {carregandoHorarios && <p className="texto-suave">Buscando horários...</p>}
              {!carregandoHorarios && horarios.length === 0 && (
                <p className="texto-suave">Nenhum horário livre neste dia. Tente outro dia.</p>
              )}
              <div className="chips">
                {horarios.map((h) => (
                  <button
                    key={h}
                    type="button"
                    className={`chip ${horario === h ? 'chip--marcado' : ''}`}
                    onClick={() => setHorario(h)}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="agendar-acoes">
            <button type="button" className="botao botao--contorno" onClick={() => setPasso(1)}>
              <Icon name="arrow_back" />
              Voltar
            </button>
            <button
              type="button"
              className="botao botao--grande"
              disabled={!data || !horario}
              onClick={() => {
                setErro('');
                setPasso(3);
              }}
            >
              Ver resumo
              <Icon name="arrow_forward" />
            </button>
          </div>
        </>
      )}

      {/* ===== PASSO 3: resumo e confirmação ===== */}
      {passo === 3 && (
        <>
          <div className="card agendar-bloco">
            <h3>Resumo do pedido</h3>
            <div>
              <div className="resumo__linha">
                <span>Veículo</span>
                <strong>
                  {veiculo?.placa} · {veiculo?.marca} {veiculo?.modelo}
                </strong>
              </div>
              <div className="resumo__linha">
                <span>Data</span>
                <strong>{diaLongo(data)}</strong>
              </div>
              <div className="resumo__linha">
                <span>Horário</span>
                <strong>{horario}</strong>
              </div>
              {escolhidos.map((s) => (
                <div key={s.id} className="resumo__linha">
                  <span>{s.nome}</span>
                  <span>{formatarPreco(s.preco)}</span>
                </div>
              ))}
              <div className="resumo__linha">
                <span>Tempo estimado</span>
                <strong>{formatarDuracao(duracaoTotal)}</strong>
              </div>
              <div className="resumo__linha">
                <span>Total</span>
                <span className="resumo__total">{formatarPreco(valorTotal)}</span>
              </div>
            </div>

            <label className="campo">
              <span>Observações (opcional)</span>
              <textarea
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Ex: carro com barro pesado"
              />
            </label>
          </div>

          <div className="agendar-acoes">
            <button type="button" className="botao botao--contorno" onClick={() => setPasso(2)}>
              <Icon name="arrow_back" />
              Voltar
            </button>
            <button type="button" className="botao botao--grande" disabled={enviando} onClick={confirmar}>
              <Icon name="check_circle" />
              {enviando ? 'Confirmando...' : 'Confirmar agendamento'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
