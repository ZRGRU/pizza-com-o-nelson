# Documentação de Requisitos - Pizza Split

## 1. Introdução
O **Pizza Split** é uma aplicação web destinada a facilitar a organização de eventos de consumo de pizza em grupo. O sistema visa resolver problemas comuns como cálculo de fatias, divisão justa de valores, arrecadação financeira e prestação de contas (transparência).

## 2. Atores do Sistema
| Ator | Descrição |
| :--- | :--- |
| **Participante** | Usuário padrão do sistema. Pode visualizar eventos, se inscrever, sair de eventos, visualizar custos e enviar comprovantes de pagamento. |
| **Organizador** | Usuário com privilégios de gestão sobre um evento específico. Cria o evento, define regras (prazos, valores), valida pagamentos e fecha o evento. |
| **Administrador** | Usuário com privilégios globais (Super User). Pode gerenciar todos os usuários, resetar senhas e promover organizadores. |

---

## 3. Requisitos Funcionais (RF)

### Módulo 01: Autenticação e Perfil
| ID | Requisito | Detalhes |
| :--- | :--- | :--- |
| **RF001** | Cadastro de Usuário | O sistema deve permitir o cadastro informando Nome Completo, E-mail, Matrícula (opcional) e Senha. |
| **RF002** | Login no Sistema | O acesso deve ser feito via E-mail e Senha. O sistema não deve permitir login com credenciais inválidas. |
| **RF003** | Edição de Perfil | O usuário deve poder alterar seu Nome, Matrícula e E-mail a qualquer momento. |
| **RF004** | Avatar | O usuário deve poder fazer upload de uma foto de perfil. Caso contrário, exibe-se as iniciais. |
| **RF005** | Validação de Dados | O sistema deve validar formato de e-mail e unicidade de cadastro. |

### Módulo 02: Gestão de Eventos (Organizador)
| ID | Requisito | Detalhes |
| :--- | :--- | :--- |
| **RF006** | Criação de Evento | O Organizador deve poder criar um evento informando: Título, Preço da Pizza, Fatias por Pizza, Fatias por Pessoa e Dados de Pagamento. |
| **RF007** | Prazos Duplos | O evento deve ter duas datas limites: **Prazo de Inscrição** (congelamento da lista) e **Prazo de Pagamento**. |
| **RF008** | Edição de Evento | O Organizador pode alterar os dados do evento enquanto ele não estiver fechado. |
| **RF009** | Cancelamento | O Organizador pode excluir um evento, removendo-o do sistema. |
| **RF010** | Promoção de Pares | Um Organizador pode promover um Participante do evento para se tornar também um Organizador no sistema. |

### Módulo 03: Inscrição e Cálculo (Lógica de Negócio)
| ID | Requisito | Detalhes |
| :--- | :--- | :--- |
| **RF011** | Adesão ao Evento | Participantes podem entrar ou sair livremente **apenas antes do Prazo de Inscrição**. |
| **RF012** | Congelamento | Após o prazo de inscrição, a lista de participantes é travada para fixar o valor do rateio. |
| **RF013** | Cálculo Automático | O sistema calcula: Total de Fatias, Quantidade de Pizzas (arredondado para cima) e Valor por Pessoa. |
| **RF014** | Participação do Organizador | O Organizador é incluído como participante pagante para garantir transparência no rateio. |

### Módulo 04: Pagamento e Comprovação
| ID | Requisito | Detalhes |
| :--- | :--- | :--- |
| **RF015** | Liberação Condicional | O envio de comprovantes só é liberado **após o encerramento das inscrições**. |
| **RF016** | Upload de Comprovante | O Participante envia um arquivo (imagem/pdf) comprovando o pagamento. |
| **RF017** | Facilidade Pix | Botão para copiar a Chave Pix/Dados de pagamento para a área de transferência. |
| **RF018** | Validação | O Organizador visualiza o arquivo e altera o status para "Confirmado" ou "Rejeitado". |
| **RF019** | Motivo de Rejeição | Ao rejeitar, é obrigatório informar o motivo ao participante. |

### Módulo 05: Administração (Novo - v1.0.0-rc2)
| ID | Requisito | Detalhes |
| :--- | :--- | :--- |
| **RF020** | Painel Admin | Rota exclusiva `/admin` para usuários com role `admin`. |
| **RF021** | Listagem Geral | Visualização tabular de todos os usuários cadastrados no banco de dados. |
| **RF022** | Gestão de Roles | Capacidade de promover ou rebaixar qualquer usuário (Participante <-> Organizador). |
| **RF023** | Reset de Senha | Capacidade de redefinir a senha de um usuário para o padrão "123". |
| **RF024** | Criação Manual | Admin pode criar usuários manualmente sem efetuar login automático na nova conta. |

### Módulo 06: Feedback (Novo - v1.0.0-rc2)
| ID | Requisito | Detalhes |
| :--- | :--- | :--- |
| **RF025** | Envio de Feedback | Componente acessível globalmente para envio de sugestões/bugs, salvos no servidor. |

---

## 4. Requisitos Não-Funcionais (RNF)

| ID | Requisito | Detalhes |
| :--- | :--- | :--- |
| **RNF001** | Stack Tecnológico | React (Frontend) + Node.js/Express (Backend). |
| **RNF002** | Segurança | Senhas armazenadas com Hash (Bcrypt). Rotas de Admin protegidas. |
| **RNF003** | Persistência | Dados salvos em arquivo JSON local (`db.json`) para portabilidade. |
| **RNF004** | Armazenamento | Uploads físicos salvos em diretórios locais (`/uploads`). |
| **RNF005** | Responsividade | Interface adaptável via Tailwind CSS. |
