# Sistema de Gestão de Lava-Jato / Estética Automotiva

Aplicação web para gerenciar um lava-jato. O **cliente** consulta o catálogo, agenda um horário, paga pela plataforma e acompanha o andamento do veículo. O **funcionário** recebe as tarefas do dia e atualiza o status com um clique. O **administrador** gerencia serviços, agenda e equipe, e acompanha todos os agendamentos.

## Tecnologias

- **Backend (API):** Node.js, Express e Prisma
- **Banco de dados:** PostgreSQL
- **Frontend:** React + Vite
- **Infraestrutura:** Docker (nada além do Docker precisa ser instalado)
- **Autenticação:** JWT, com senhas armazenadas com hash bcrypt

## Perfis de acesso

| Perfil | O que pode fazer |
|---|---|
| `CLIENTE` | Ver catálogo, cadastrar veículos, agendar, pagar, acompanhar e cancelar agendamentos |
| `FUNCIONARIO` | Ver as tarefas atribuídas a ele e avançar o status do veículo |
| `ADMIN` | Gerenciar serviços, agenda e funcionários; ver e cancelar qualquer agendamento |

## Telas do sistema

### Público
| Rota | Descrição |
|---|---|
| `/` | Página inicial |
| `/login` e `/cadastro` | Entrar e criar conta de cliente |
| `/servicos` | Catálogo com descrição, imagem, preço e duração de cada serviço |

### Cliente
| Rota | Descrição |
|---|---|
| `/meus-veiculos` | Cadastro de carro, moto ou caminhão, cada um com campos próprios |
| `/agendar` | Agendamento em 3 passos: serviços e veículo, dia e horário livre, resumo e confirmação |
| `/pagamento/:id` | Pagamento por PIX ou cartão (simulado) |
| `/meus-agendamentos` | Etapas do veículo, extrato, situação do pagamento e cancelamento |

### Funcionário
| Rota | Descrição |
|---|---|
| `/tarefas` | Agendamentos do dia, com botão de um clique para avançar o status |

### Administrador
| Rota | Descrição |
|---|---|
| `/admin/agendamentos` | Todos os agendamentos, com filtros por dia e status, funcionário, pagamento, avanço de status e cancelamento |
| `/admin/servicos` | Cadastrar, editar, definir preço, desativar e reativar serviços |
| `/admin/agenda` | Abrir dias e horários em lote e fechar dias |
| `/admin/funcionarios` | Cadastrar equipe, ativar e desativar |
| `/admin/relatorios` | Faturamento (pagamentos pagos) e serviços concluídos por período, com detalhamento por serviço e forma de pagamento |

## Como o sistema funciona

- **Horários livres:** um horário só é oferecido se houver funcionário ativo livre durante toda a duração dos serviços escolhidos. Horários passados não aparecem, e cancelamentos liberam o horário novamente.
- **Distribuição automática:** o agendamento é atribuído ao funcionário livre com menos tarefas no dia.
- **Sem conflito de reservas:** a criação do agendamento roda em transação, então dois clientes nunca ficam com a mesma vaga.
- **Preço congelado:** cada serviço guarda o valor cobrado no momento da contratação. Alterar o preço depois não muda agendamentos antigos.
- **Acompanhamento:** `Agendado → Veículo recebido → Em aguardo → Em serviço → Finalizado / aguardando retirada`. A tela do cliente se atualiza sozinha a cada 10 segundos.
- **Cancelamento:** o cliente cancela enquanto o agendamento está `Agendado` e antes do horário; o administrador cancela até a finalização.
- **Serviços:** "desativar" não apaga o serviço, o que preserva o histórico.
- **Veículos:** só podem ser removidos se não tiverem agendamentos.

## Pagamento (simulado)

Não há integração com operadora real. O módulo usa o padrão de projeto **Strategy**:

- `EstrategiaPagamento`: contrato com o método `realizarPagamento(valor, dados)`
- `PagamentoPix` e `PagamentoCartao`: estratégias concretas
- `ContextoPagamento`: recebe a estratégia escolhida e executa o pagamento

Os arquivos ficam em `src/services/pagamento/`, `src/controllers/pagamentoController.js` e `src/routes/pagamentoRoutes.js`. Para adicionar uma nova forma de pagamento, basta criar uma classe e registrá-la, sem alterar o restante.

**Regras da simulação:**
- **PIX:** gera um código "copia e cola" fictício e o pagamento fica `PENDENTE`. O botão "Simular pagamento" muda para `PAGO`.
- **Cartão (crédito ou débito):** qualquer número de 13 a 19 dígitos é aprovado, exceto os terminados em `0000`, que são recusados. Após a recusa, é possível tentar de novo.
- O valor cobrado vem sempre do banco, nunca do navegador, e o número do cartão **não é armazenado**.
- O pagamento não altera o status do agendamento nem bloqueia o trabalho do funcionário.

## Limitações atuais

- A imagem do serviço é informada por URL (não há upload de arquivo).
- O acompanhamento é atualizado por consulta periódica (10 s), sem WebSocket.
- Não há notificações pop-up.

---

# Guia de instalação e uso

## 1. Instalar os programas (só na primeira vez)

**Docker Desktop (obrigatório):** baixe em https://www.docker.com/products/docker-desktop/, instale, reinicie se for pedido e abra o programa até aparecer **"Engine running"**. No Windows, se pedir WSL, rode `wsl --update` no PowerShell e reinicie. O Docker Desktop precisa estar aberto sempre que usar o sistema.

**VS Code (recomendado):** https://code.visualstudio.com/

## 2. Abrir o projeto e criar o `.env`

1. No VS Code: **File → Open Folder** e escolha a pasta que contém `Dockerfile` e `docker-compose.yml`.
2. Abra o terminal: **Terminal → New Terminal**.
3. Crie o `.env` (ele não vai para o GitHub, então cada pessoa cria o seu):

```bash
cp .env.example .env
```

No PowerShell, se der erro: `copy .env.example .env`. Os valores padrão funcionam. Se quiser, troque o `JWT_SECRET` por um texto com mais de 32 caracteres.

## 3. Ligar o sistema

```bash
docker compose up -d --build
docker compose exec app npx prisma db seed
```

A primeira vez demora alguns minutos. O seed cria o administrador e os serviços de exemplo (pode ser executado de novo sem duplicar).

## 4. Acessar no navegador

| O quê | Endereço |
|---|---|
| **Telas do sistema** | http://localhost:5173 |
| API (saúde) | http://localhost:3000/api/health |
| Prisma Studio (banco) | http://localhost:5555 (ver seção 8) |

**Administrador:** `admin@lavajato.com` / `admin123`

## 5. Roteiro para experimentar o sistema

Use **duas janelas** (uma normal e uma anônima, ou dois navegadores) para ter dois perfis ao mesmo tempo, pois o login fica no `localStorage`, compartilhado entre as abas.

1. **Admin:** em *Funcionários*, cadastre um funcionário (ex.: Arthur Moura, `arthur@lavajato.com`, `senha123`, Lavador). Em *Agenda*, abra os dias e horários. Horários de hoje só aparecem se ainda não passaram.
2. **Cliente:** crie uma conta em `/cadastro` e cadastre um veículo em *Meus veículos*.
3. **Agendamento:** em *Agendar*, escolha veículo e serviço, depois dia e horário livre, e confirme.
4. **Pagamento:** use PIX (gerar código e *Simular pagamento*) ou cartão (`4111 1111 1111 1111` aprova; `4000 0000 0000 0000` é recusado).
5. **Funcionário:** em *Minhas tarefas*, escolha o dia do agendamento e clique em *Avançar* até Finalizado.
6. **Cliente:** em *Meus agendamentos*, o status acompanha em até 10 segundos, sem recarregar.
7. **Admin:** em *Agendamentos*, confira cliente, funcionário, pagamento e filtros. Teste o cancelamento: o horário volta a ficar livre.

## 6. Desligar e uso diário

| Quero... | Comando |
|---|---|
| Ligar | `docker compose up -d` |
| Ligar após baixar mudanças | `docker compose up -d --build` |
| Ver se está tudo rodando | `docker compose ps` (3 itens **Up**) |
| Ver erros | `docker compose logs -f` |
| Reiniciar a API após mexer em `src/` | `docker compose restart app` |
| Desligar (mantém os dados) | `docker compose down` |
| Apagar tudo e recomeçar | `docker compose down -v` (depois `up -d --build` e o seed) |

Ao salvar arquivos de `frontend/`, a tela atualiza sozinha.

## 7. Problemas comuns

- **`docker` não reconhecido:** instale o Docker Desktop e reabra o VS Code.
- **`Cannot connect to the Docker daemon`:** abra o Docker Desktop e espere "Engine running".
- **`port is already allocated`:** outra instância usa as portas 3000, 5173, 5555 ou 2222. Rode `docker compose down` na outra pasta.
- **Tela não abre:** aguarde cerca de 30 segundos e veja `docker compose logs frontend`.
- **"Erro ao conectar com a API" ou API parada (`Exited`):** veja `docker compose logs app`. `Cannot find module` indica arquivo faltando no projeto.
- **`JWT_SECRET ausente ou muito curto`:** o `.env` não existe ou o segredo tem menos de 32 caracteres.
- **Login do admin falha:** rode o seed.
- **Nenhum horário aparece ao agendar:** é preciso ter dias abertos na agenda e ao menos um funcionário ativo. Horários que já passaram não são exibidos.

## 8. Ver e editar os dados do banco

**Prisma Studio:**
```bash
docker compose exec app npx prisma studio --port 5555 --hostname 0.0.0.0 --browser none
```
Abra http://localhost:5555 (`Ctrl + C` para fechar).

**DBeaver / pgAdmin:** host `localhost`, porta `2222`, banco `lavajato_db`, usuário `postgres`, senha `postgres`.

## 9. Usar a API diretamente

Use Thunder Client, Insomnia ou Postman. Faça `POST http://localhost:3000/api/auth/login` com `{ "email": "admin@lavajato.com", "senha": "admin123" }`, copie o `token` e envie `Authorization: Bearer <token>` nas rotas protegidas.

| Grupo | Prefixo | Objetivo |
|---|---|---|
| Autenticação | `/api/auth` | Cadastro de cliente, login, usuário logado |
| Funcionários | `/api/funcionarios` | Admin gerencia a equipe |
| Clientes | `/api/clientes` | Equipe consulta clientes |
| Serviços | `/api/servicos` | Catálogo público; admin gerencia |
| Veículos | `/api/veiculos` | Cliente gerencia os seus |
| Agenda | `/api/agenda` | Dias, horários e horários livres |
| Agendamentos | `/api/agendamentos` | Reserva, status e cancelamento |
| Pagamentos | `/api/pagamentos` | Pagamento simulado (PIX e cartão) |

Cada arquivo em `src/routes/` documenta as rotas, quem pode usá-las e o que enviar.

## 10. Para quem vai programar

```
├── server.js                 # Liga o servidor Express
├── prisma/                   # schema.prisma, migrations e seed.js
├── src/
│   ├── routes/               # Rotas da API (documentadas)
│   ├── controllers/          # Lógica de cada rota
│   ├── services/             # Regras de negócio (disponibilidade, pagamento)
│   ├── middlewares/          # Autenticação, perfis e tratamento de erros
│   ├── config/               # Prisma, JWT, fuso horário
│   └── utils/                # Validações
├── frontend/src/
│   ├── pages/                # Telas (cada uma com seu .css)
│   ├── components/           # Navbar, Icon, RotaProtegida
│   ├── contexts/             # AuthContext (login)
│   └── services/api.js       # Comunicação com a API
└── docs/TELAS-FRONTEND.md    # Detalhes das telas
```

- **Alterar o banco:** edite `prisma/schema.prisma`, rode `docker compose exec app npx prisma migrate dev --name descricao` e reinicie a API.
- **Proteger uma rota:** `router.post('/', autenticar, autorizar('ADMIN'), controller.criar);`. O usuário logado fica em `req.usuario` (`{ id, perfil }`) e erros usam `throw new HttpError(404, 'Mensagem')`.
- Valores em dinheiro chegam como **texto** no JSON; use `Number(valor)` no frontend.
- Datas da agenda: `AAAA-MM-DD`; horários: `HH:MM`, no horário de Brasília.
- Ícones: **Material Symbols** do Google.