/**
 * Meus veículos (cliente): lista, cadastra e remove os veículos do cliente logado.
 * API: GET/POST /api/veiculos e DELETE /api/veiculos/:placa
 */
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './MeusVeiculos.css';

const TIPOS = [
  { valor: 'CARRO', rotulo: 'Carro', icone: 'directions_car' },
  { valor: 'MOTO', rotulo: 'Moto', icone: 'two_wheeler' },
  { valor: 'CAMINHAO', rotulo: 'Caminhão', icone: 'local_shipping' }
];

const FORM_VAZIO = {
  placa: '',
  marca: '',
  modelo: '',
  ano: '',
  tipo: 'CARRO',
  numeroPortas: '',
  tipoCombustivel: '',
  cilindradas: '',
  capacidadeCarga: '',
  numeroEixos: ''
};

// Campos extras que aparecem conforme o tipo escolhido
const CAMPOS_EXTRAS = {
  CARRO: [
    { nome: 'numeroPortas', rotulo: 'Nº de portas', type: 'number' },
    { nome: 'tipoCombustivel', rotulo: 'Combustível', type: 'text' }
  ],
  MOTO: [{ nome: 'cilindradas', rotulo: 'Cilindradas', type: 'number' }],
  CAMINHAO: [
    { nome: 'capacidadeCarga', rotulo: 'Capacidade de carga (t)', type: 'number' },
    { nome: 'numeroEixos', rotulo: 'Nº de eixos', type: 'number' }
  ]
};

function iconeDoTipo(tipo) {
  return TIPOS.find((t) => t.valor === tipo)?.icone || 'directions_car';
}

function rotuloDoTipo(tipo) {
  return TIPOS.find((t) => t.valor === tipo)?.rotulo || tipo;
}

export function MeusVeiculos() {
  const [veiculos, setVeiculos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState(FORM_VAZIO);
  const [enviando, setEnviando] = useState(false);

  async function carregar() {
    try {
      setVeiculos(await api.get('/veiculos'));
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setEnviando(true);

    // Monta o body só com os campos que pertencem ao tipo escolhido
    const body = {
      placa: form.placa,
      marca: form.marca,
      modelo: form.modelo,
      ano: Number(form.ano),
      tipo: form.tipo
    };
    for (const campo of CAMPOS_EXTRAS[form.tipo]) {
      if (form[campo.nome] !== '') {
        body[campo.nome] = campo.type === 'number' ? Number(form[campo.nome]) : form[campo.nome];
      }
    }

    try {
      await api.post('/veiculos', body);
      setForm(FORM_VAZIO);
      setMostrarForm(false);
      setSucesso('Veículo cadastrado com sucesso!');
      await carregar();
    } catch (err) {
      setErro(err.status === 409 ? 'Esta placa já está cadastrada.' : err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function remover(placa) {
    if (!window.confirm(`Remover o veículo ${placa}?`)) return;
    setErro('');
    setSucesso('');
    try {
      await api.delete(`/veiculos/${placa}`);
      setSucesso('Veículo removido.');
      await carregar();
    } catch (err) {
      setErro(err.message); // ex: veículo com agendamentos não pode ser removido
    }
  }

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="directions_car" size={32} />
        <h1>Meus veículos</h1>
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}
      {sucesso && <p className="texto-suave">{sucesso}</p>}

      {carregando && <p className="texto-suave">Carregando veículos...</p>}

      {!carregando && veiculos.length === 0 && !mostrarForm && (
        <p className="texto-suave">Você ainda não cadastrou nenhum veículo.</p>
      )}

      <div className="veiculos-lista">
        {veiculos.map((v) => (
          <article key={v.placa} className="card veiculo">
            <div className="veiculo__topo">
              <span className="veiculo__placa">{v.placa}</span>
              <Icon name={iconeDoTipo(v.tipo)} size={28} />
            </div>
            <div className="veiculo__detalhes">
              <strong>
                {v.marca} {v.modelo}
              </strong>
              <span className="texto-suave">
                {rotuloDoTipo(v.tipo)} · {v.ano}
              </span>
            </div>
            <button
              type="button"
              className="botao botao--contorno veiculo__remover"
              onClick={() => remover(v.placa)}
            >
              <Icon name="delete" />
              Remover
            </button>
          </article>
        ))}
      </div>

      {!mostrarForm ? (
        <button type="button" className="botao" onClick={() => setMostrarForm(true)}>
          <Icon name="add" />
          Adicionar veículo
        </button>
      ) : (
        <form className="card veiculos-form" onSubmit={salvar}>
          <h3>Novo veículo</h3>

          <label className="campo">
            <span>Tipo</span>
            <select value={form.tipo} onChange={alterar('tipo')}>
              {TIPOS.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.rotulo}
                </option>
              ))}
            </select>
          </label>

          <div className="veiculos-form__grade">
            <label className="campo">
              <span>Placa</span>
              <input
                value={form.placa}
                onChange={alterar('placa')}
                placeholder="ABC1D23"
                maxLength={8}
                required
              />
            </label>
            <label className="campo">
              <span>Marca</span>
              <input value={form.marca} onChange={alterar('marca')} required />
            </label>
            <label className="campo">
              <span>Modelo</span>
              <input value={form.modelo} onChange={alterar('modelo')} required />
            </label>
            <label className="campo">
              <span>Ano</span>
              <input
                type="number"
                value={form.ano}
                onChange={alterar('ano')}
                min={1900}
                max={new Date().getFullYear() + 1}
                required
              />
            </label>

            {CAMPOS_EXTRAS[form.tipo].map((c) => (
              <label key={c.nome} className="campo">
                <span>{c.rotulo} (opcional)</span>
                <input
                  type={c.type}
                  value={form[c.nome]}
                  onChange={alterar(c.nome)}
                  min={c.type === 'number' ? 0 : undefined}
                  step={c.nome === 'capacidadeCarga' ? '0.1' : undefined}
                />
              </label>
            ))}
          </div>

          <div className="veiculo__topo">
            <button
              type="button"
              className="botao botao--contorno"
              onClick={() => {
                setMostrarForm(false);
                setForm(FORM_VAZIO);
                setErro('');
              }}
            >
              Cancelar
            </button>
            <button type="submit" className="botao" disabled={enviando}>
              {enviando ? 'Salvando...' : 'Salvar veículo'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}