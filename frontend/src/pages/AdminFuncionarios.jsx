/**
 * Funcionários (admin): lista a equipe, cadastra novos e ativa/desativa.
 * API: GET/POST /funcionarios e PATCH /funcionarios/:id
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import './AdminFuncionarios.css';

const FORM_VAZIO = { nome: '', email: '', senha: '', cargo: '' };

export function AdminFuncionarios() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [form, setForm] = useState(FORM_VAZIO);
  const [enviando, setEnviando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setFuncionarios(await api.get('/funcionarios'));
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

  async function cadastrar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setEnviando(true);
    try {
      await api.post('/funcionarios', form);
      setForm(FORM_VAZIO);
      setSucesso('Funcionário cadastrado com sucesso!');
      await carregar();
    } catch (err) {
      setErro(err.status === 409 ? 'Já existe uma conta com este e-mail.' : err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function alternarAtivo(f) {
    setErro('');
    setSucesso('');
    try {
      await api.patch(`/funcionarios/${f.id}`, { ativo: !f.ativo });
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="pagina">
      <div className="pagina__titulo">
        <Icon name="badge" size={32} />
        <h1>Funcionários</h1>
      </div>

      {erro && (
        <div className="alerta alerta--erro">
          <Icon name="error" />
          {erro}
        </div>
      )}
      {sucesso && <p className="texto-suave">{sucesso}</p>}

      <form className="card func-bloco func-form" onSubmit={cadastrar}>
        <h3>Novo funcionário</h3>
        <div className="func-form__grade">
          <label className="campo">
            <span>Nome</span>
            <input value={form.nome} onChange={alterar('nome')} required />
          </label>
          <label className="campo">
            <span>E-mail</span>
            <input type="email" value={form.email} onChange={alterar('email')} required />
          </label>
          <label className="campo">
            <span>Senha</span>
            <input
              type="password"
              value={form.senha}
              onChange={alterar('senha')}
              minLength={6}
              autoComplete="new-password"
              required
            />
          </label>
          <label className="campo">
            <span>Cargo</span>
            <input value={form.cargo} onChange={alterar('cargo')} placeholder="Ex: Lavador" required />
          </label>
        </div>
        <div>
          <button type="submit" className="botao" disabled={enviando}>
            <Icon name="person_add" />
            {enviando ? 'Cadastrando...' : 'Cadastrar funcionário'}
          </button>
        </div>
      </form>

      <div className="card func-bloco">
        <h3>Equipe</h3>
        {carregando && <p className="texto-suave">Carregando...</p>}
        {!carregando && funcionarios.length === 0 && (
          <p className="texto-suave">Nenhum funcionário cadastrado ainda.</p>
        )}

        <div className="func-lista">
          {funcionarios.map((f) => (
            <article key={f.id} className="card func-item">
              <div className="func-item__topo">
                <strong>{f.user.nome}</strong>
                <span className={`func-item__status ${f.ativo ? '' : 'func-item__status--inativo'}`}>
                  {f.ativo ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              <span className="texto-suave">{f.cargo}</span>
              <span className="texto-suave">{f.user.email}</span>
              <div className="func-item__acoes">
                <button type="button" className="botao botao--contorno" onClick={() => alternarAtivo(f)}>
                  <Icon name={f.ativo ? 'person_off' : 'person'} />
                  {f.ativo ? 'Desativar' : 'Reativar'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}