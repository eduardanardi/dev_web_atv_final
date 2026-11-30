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
