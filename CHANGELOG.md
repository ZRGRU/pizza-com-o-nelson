# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/spec/v2.0.0.html).

## [1.0.0-rc2] - 2025-11-18

### Adicionado (Administração e Segurança)
- **Painel Administrativo (`/admin`):**
  - Interface tabular para gestão de todos os usuários.
  - Funcionalidade de "Resetar Senha" (para padrão "123").
  - Funcionalidade de promover/rebaixar permissões (Participante <-> Organizador).
  - Criação manual de usuários pelo Admin sem login automático.
- **Lógica de Prazos Duplos:**
  - Campos distintos para `Data Limite de Inscrição` e `Data Limite de Pagamento`.
  - Bloqueio de entrada/saída após o fim das inscrições.
  - Liberação de upload de comprovantes apenas após o fim das inscrições (valor fixo).
- **Sistema de Feedback:**
  - Componente flutuante em todas as páginas.
  - Persistência de mensagens de feedback no `db.json`.
- **Funcionalidade "Promover Organizador":**
  - Organizadores podem promover participantes do seu evento para se tornarem organizadores globais.

### Corrigido
- **Conflito de Versões React:** Removido `importmap` do `index.html` que quebrava a autenticação.
- **Credenciais:** Atualizados hashes de senha no `db.json` para corrigir erro de login.
- **UI/UX:** Removidos valores padrão (placeholders) dos campos de login para segurança.

## [1.0.0-rc1] - 2025-11-17

### Adicionado (Infraestrutura Full-Stack)
- **Backend Completo:** Servidor Node.js com Express servindo API e arquivos estáticos.
- **Persistência:** Banco de dados em arquivo JSON (`db.json`).
- **Uploads Reais:** Integração com `multer` para salvar arquivos de comprovantes e avatares fisicamente no servidor.
- **Segurança:** Implementação de `bcrypt` para hashing de senhas e validação de e-mails no backend.

## [0.6.0] - 2025-11-17

### Adicionado (Fluxo Financeiro)
- **Pagamento e Comprovação (RF15-RF19):**
  - Upload de comprovantes pelos participantes.
  - Validação (Aprovar/Rejeitar) pelo organizador com motivo de rejeição.
  - Botão "Copiar Chave Pix".
- **Fechamento e Histórico:**
  - Funcionalidade de fechar eventos.
  - Página de Histórico de eventos passados.

## [0.5.0] - 2025-11-17

### Adicionado (Gestão de Eventos)
- **CRUD de Eventos:**
  - Edição de detalhes do evento.
  - Cancelamento/Exclusão de eventos.
  - Listagem de eventos ativos na Home.

## [0.4.0] - 2025-11-17

### Adicionado (Lógica de Participação)
- **Dinâmica de Adesão:**
  - Funções para entrar e sair de eventos.
  - Cálculo dinâmico de custo por pessoa baseado no número de participantes.
  - Status de "Participante" vs "Organizador" na interface.

## [0.3.0] - 2025-11-17

### Adicionado (Estrutura de Eventos)
- **Páginas de Evento:**
  - `CreateEventPage` com formulário completo.
  - `EventDetailPage` exibindo resumo financeiro e lista de participantes.

## [0.2.0] - 2025-11-17

### Adicionado (Autenticação e Perfil)
- **Sistema de Usuários:**
  - Páginas de Login e Cadastro (`LoginPage`, `RegisterPage`).
  - Página de Perfil (`ProfilePage`) e Edição (`EditProfilePage`).
  - Contexto de Autenticação (`AuthContext`).

## [0.1.0] - 2025-11-17

### Adicionado (Setup)
- Estrutura inicial do projeto React + TypeScript + Vite/Esbuild.
- Configuração do Tailwind CSS.
- Definição inicial de Tipos (`types/index.ts`).
