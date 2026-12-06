# Telas do frontend: o que foi implementado

Branch: `feature/telas-frontend`. Só frontend (`frontend/src`); o backend não foi alterado.

## Status das telas

| Perfil | Rota | Tela | Status |
|---|---|---|---|
| Público | `/`, `/login`, `/cadastro`, `/servicos` | Início, login, cadastro, catálogo | Já existia |
| Cliente | `/meus-veiculos` | Cadastrar, listar e remover veículos | Pronta |
| Cliente | `/agendar` | Agendamento em 3 passos | Pronta |
| Cliente | `/meus-agendamentos` | Acompanhamento do status, extrato e cancelamento | Pronta |
| Admin | `/admin/agenda` | Abrir e fechar dias e horários | Pronta |
| Admin | `/admin/funcionarios` | Cadastrar equipe, ativar e desativar | Pronta |
| Funcionário | `/tarefas` | Lista de tarefas e botão "avançar status" | **Pendente** |
| Admin | `/admin/servicos` | CRUD de serviços | **Pendente** |
| Admin | `/admin/agendamentos` | Visão geral | **Pendente** |
| Admin | `/admin/relatorios` | Dashboard de faturamento | **Pendente** (sem rota no backend) |
| Cliente | (sem rota) | Pagamento PIX/cartão | **Pendente** (sem rota no backend) |

## Arquivos

Novos, em `frontend/src/pages/` (cada `.jsx` tem seu `.css`):
`MeusVeiculos`, `Agendar`, `MeusAgendamentos`,

--------------------------------------------------------------------

# Telas do frontend e pagamento fictício: o que foi implementado

Branch: `feature/telas-frontend`.

**Atenção:** esta versão é majoritariamente frontend (`frontend/src`), mas **inclui backend novo para pagamentos**. Foram adicionados apenas arquivos novos e **2 linhas em `src/routes/index.js`**. Nenhum arquivo existente do backend teve a lógica alterada.

## Status das telas

| Perfil | Rota | Tela | Status |
|---|---|---|---|
| Público | `/`, `/login`, `/cadastro`, `/servicos` | Início, login, cadastro, catálogo | Já existia |
| Cliente | `/meus-veiculos` | Cadastrar, listar e remover veículos | Pronta |
| Cliente | `/agendar` | Agendamento em 3 passos | Pronta |
| Cliente | `/meus-agendamentos` | Acompanhamento do status, extrato, pagamento e cancelamento | Pronta |
| Cliente | `/pagamento/:id` | Pagamento fictício (PIX e cartão) | Pronta |
| Funcionário | `/tarefas` | Lista de tarefas do dia e botão "avançar status" | Pronta |
| Admin | `/admin/agendamentos` | Visão geral, filtros, avançar status e cancelar | Pronta |
| Admin | `/admin/servicos` | Cadastrar, editar, precificar, desativar e reativar serviços | Pronta |
| Admin |
