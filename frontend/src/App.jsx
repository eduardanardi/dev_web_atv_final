/**
 * Mapa de páginas do sistema.
 * Cada grupo de rotas protegidas só abre para os perfis indicados.
 * Páginas com <EmConstrucao> ainda precisam ser feitas.
 */
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { RotaProtegida } from './components/RotaProtegida';
import { Inicio } from './pages/Inicio';
import { Login } from './pages/Login';
import { Cadastro } from './pages/Cadastro';
import { Servicos } from './pages/Servicos';
import { EmConstrucao } from './pages/EmConstrucao';
import { MeusVeiculos } from './pages/MeusVeiculos';
import { Agendar } from './pages/Agendar';
import { AdminAgenda } from './pages/AdminAgenda';
import { AdminFuncionarios } from './pages/AdminFuncionarios';
import { MeusAgendamentos } from './pages/MeusAgendamentos';
import { AdminServicos } from './pages/AdminServicos';
import { AdminAgendamentos } from './pages/AdminAgendamentos';
import { Pagamento } from './pages/Pagamento';
import { AdminRelatorios } from './pages/AdminRelatorios';
import { Tarefas } from './pages/Tarefas';
import './App.css';

/** Estrutura comum: navbar em cima, página embaixo */
function Layout() {
  return (
    <div className="app">
      <Navbar />
      <main className="app__conteudo">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  const { carregando } = useAuth();

  // Enquanto confere se já havia alguém logado, evita "piscar" a tela de login
  if (carregando) return <div className="carregando-tela">Carregando...</div>;

  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Públicas */}
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/servicos" element={<Servicos />} />

        {/* Cliente */}
        <Route element={<RotaProtegida perfis={['CLIENTE']} />}>
          <Route path="/agendar" element={<Agendar />} />
          <Route path="/meus-agendamentos" element={<MeusAgendamentos />} />
          <Route path="/meus-veiculos" element={<MeusVeiculos />} />
          <Route path="/pagamento/:id" element={<Pagamento />} />
        </Route>

        {/* Funcionário */}
        <Route element={<RotaProtegida perfis={['FUNCIONARIO']} />}>
          <Route path="/tarefas" element={<Tarefas />} />
        </Route>

        {/* Administrador */}
        <Route element={<RotaProtegida perfis={['ADMIN']} />}>
          <Route path="/admin/agendamentos" element={<AdminAgendamentos />} />
          <Route path="/admin/servicos" element={<AdminServicos />} />
          <Route path="/admin/agenda" element={<AdminAgenda />} />
          <Route path="/admin/funcionarios" element={<AdminFuncionarios />} />
          <Route path="/admin/relatorios" element={<AdminRelatorios />} />
        </Route>

        {/* Endereço que não existe: volta para o início */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
