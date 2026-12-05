/**
 * Gerenciar serviços (admin): cadastra, edita, precifica, desativa e reativa (FR03 / HU01 / HU03).
 * API: GET/POST /servicos, PATCH /servicos/:id, DELETE /servicos/:id (desativa)
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './AdminServicos.css';

const FORM_VAZIO = { nome: '', descricao: '', preco: '', duracaoMinutos: '60', imagemUrl: '' };

const formatarPreco = (valor) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function AdminServicos() {
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [form, setForm] = useState(FORM_VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setServicos(await api.get('/servicos'));
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  function iniciarEdicao(s) {
    setEditandoId(s.id);
    setForm({
      nome: s.nome,
      descricao: s.descricao,
      preco: String(s.preco),
      duracaoMinutos: String(s.duracaoMinutos),
      imagemUrl: s.imagemUrl || ''
    });
    setErro('');
    setSucesso('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setForm(FORM_VAZIO);
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setEnviando(true);

    const body = {
      nome: form.nome,
      descricao: form.descricao,
      preco: Number(String(form.preco).replace(',', '.')),
      duracaoMinutos: Number(form.duracaoMinutos),
      imagemUrl: form.imagemUrl.trim()
    };

    try {
      if (editandoId) {
        await api.patch(`/servicos/${editandoId}`, body);
        setSucesso('Serviço atualizado.');
      } else {
        await api.post('/servicos', body);
        setSucesso('Serviço cadastrado.');
      }
      cancelarEdicao();
      await carregar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function alternarAtivo(s) {
    setErro('');
    setSucesso('');
    try {
      if (s.ativo) await api.delete(`/servicos/${s.id}`); // desativa
      else await api.patch(`/servicos/${s.id}`, { ativo: true });
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="local_car_wash" size={32} />
        <h1>Gerenciar serviços</h1>
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}
      {sucesso && <p className="texto-suave">{sucesso}</p>}

      <form className="card serv-bloco serv-form" onSubmit={salvar}>
        <h3>{editandoId ? 'Editar serviço' : 'Novo serviço'}</h3>

        <div className="serv-form__grade">
          <label className="campo">
            <span>Nome</span>
            <input value={form.nome} onChange={alterar('nome')} required />
          </label>
          <label className="campo">
            <span>Preço (R$)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.preco}
              onChange={alterar('preco')}
              required
            />
          </label>
          <label className="campo">
            <span>Duração (minutos)</span>
            <input
              type="number"
              min="5"
              step="5"
              value={form.duracaoMinutos}
              onChange={alterar('duracaoMinutos')}
              required
            />
          </label>
          <label className="campo">
            <span>URL da imagem (opcional)</span>
            <input value={form.imagemUrl} onChange={alterar('imagemUrl')} placeholder="https://..." />
          </label>
        </div>

        <label className="campo">
          <span>Descrição detalhada</span>
          <textarea value={form.descricao} onChange={alterar('descricao')} required />
        </label>

        <div className="serv-form__acoes">
          <button type="submit" className="botao" disabled={enviando}>
            <Icon name={editandoId ? 'save' : 'add'} />
            {enviando ? 'Salvando...' : editandoId ? 'Salvar alterações' : 'Cadastrar serviço'}
          </button>
          {editandoId && (
            <button type="button" className="botao botao--contorno" onClick={cancelarEdicao}>
              Cancelar edição
            </button>
          )}
        </div>
      </form>

      <div className="card serv-bloco">
        <h3>Catálogo</h3>
        {carregando && <p className="texto-suave">Carregando...</p>}
        {!carregando && servicos.length === 0 && <p className="texto-suave">Nenhum serviço cadastrado.</p>}

        <div className="grade-cards">
          {servicos.map((s) => (
            <article key={s.id} className={`card serv-item ${s.ativo ? '' : 'serv-item--inativo'}`}>
              <div className="serv-item__topo">
                <strong>{s.nome}</strong>
                <span className={`serv-item__status ${s.ativo ? '' : 'serv-item__status--inativo'}`}>
                  {s.ativo ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              <span className="texto-suave">{s.descricao}</span>
              <strong>{formatarPreco(s.preco)}</strong>
              <span className="texto-suave">{s.duracaoMinutos} min</span>
              <div className="serv-item__acoes">
                <button type="button" className="botao botao--contorno" onClick={() => iniciarEdicao(s)}>
                  <Icon name="edit" />
                  Editar
                </button>
                <button type="button" className="botao botao--contorno" onClick={() => alternarAtivo(s)}>
                  <Icon name={s.ativo ? 'visibility_off' : 'visibility'} />
                  {s.ativo ? 'Desativar' : 'Reativar'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
