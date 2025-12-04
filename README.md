# Pizza com o Nelson (Pizza Split) 🍕 - Versão 1.0.0-rc2

<div align="center">
  <img src="src/resources/logo.png" alt="Pizza com o Nelson Logo" width="150px" style="border-radius: 50%; box-shadow: 0 4px 12px rgba(0,0,0,0.1);" />
</div>
<h1 align="center">A forma mais inteligente de organizar e dividir a conta da pizza.</h1>

<p align="center">
  <strong>Chega de confusão com PIX, cálculos de cabeça e listas em grupos de WhatsApp.</strong><br/>
  O "Pizza com o Nelson" é um sistema completo que automatiza todo o processo de organizar uma noite de pizza, desde a criação do evento até a confirmação de quem pagou.
</p>

---

## 🌟 O que é o Pizza com o Nelson?

"Pizza com o Nelson" é uma aplicação web full-stack projetada para resolver um problema comum: organizar eventos em grupo que envolvem custos compartilhados. Ele oferece uma plataforma centralizada, transparente e automatizada para que um **Organizador** possa criar um evento, e os **Participantes** possam entrar, ver o valor exato a pagar e enviar seus comprovantes de pagamento de forma simples e rápida.

## ✨ Funcionalidades Principais

| Funcionalidade | Descrição |
| :--- | :--- |
| 🧑‍🍳 **Gestão de Eventos** | Defina duas fases: Inscrição (valor variável) e Pagamento (valor fixo). |
| 💸 **Cálculo Dinâmico** | O valor por pessoa é calculado automaticamente com base no número de participantes e fatias. |
| 🔐 **Painel Administrativo** | Controle total para administradores gerenciarem usuários e redefinirem senhas. |
| ⬆️ **Upload de Comprovantes** | Participantes enviam comprovantes reais que ficam salvos no servidor. |
| ✅ **Verificação Centralizada** | Organizadores visualizam e aprovam os pagamentos com um clique. |
| 📜 **Histórico Completo** | Todos os eventos são arquivados para consulta futura. |

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React com TypeScript, esbuild, Tailwind CSS.
- **Backend:** Node.js, Express.js.
- **Banco de Dados:** Arquivo JSON local (`db.json`) para portabilidade total.
- **Segurança:** Bcrypt para hash de senhas.

## 🏃 Como Executar o Projeto Localmente

1.  **Instale as dependências:**
    ```bash
    npm install
    ```

2.  **Compile o Frontend:**
    ```bash
    npm run build
    ```

3.  **Inicie o Servidor:**
    ```bash
    npm start
    ```
    Acesse em **`http://localhost:3000`**.

---

## 🐳 Como Executar com Docker

Para garantir um ambiente isolado e fácil de distribuir, você pode empacotar a aplicação em uma imagem Docker.

### 1. Construir a Imagem
Execute o comando abaixo na raiz do projeto para criar a imagem:

```bash
docker build -t pizza-split .
```

### 2. Rodar o Container (Modo Rápido)
Para testar rapidamente (nota: os dados serão perdidos ao parar o container):

```bash
docker run -p 3000:3000 pizza-split
```

### 3. Rodar com Persistência (Recomendado)
Para que os usuários, eventos e uploads (comprovantes/avatares) não sejam perdidos ao reiniciar o container, você deve usar **Volumes** para mapear o arquivo `db.json` e a pasta `uploads` da sua máquina para dentro do container.

No Linux/Mac:
```bash
docker run -d \
  -p 3000:3000 \
  -v $(pwd)/db.json:/app/db.json \
  -v $(pwd)/uploads:/app/uploads \
  --name pizza-app \
  pizza-split
```

No Windows (PowerShell):
```powershell
docker run -d `
  -p 3000:3000 `
  -v ${PWD}/db.json:/app/db.json `
  -v ${PWD}/uploads:/app/uploads `
  --name pizza-app `
  pizza-split
```

Acesse a aplicação em `http://localhost:3000`.

---

## 🌐 Como Publicar na Internet (Tailscale Funnel)

Se você deseja mostrar este projeto para amigos ou acessá-lo do celular sem configurar servidores complexos ou abrir portas no roteador, você pode usar o **Tailscale Funnel**.

### Pré-requisitos
1.  Ter o [Tailscale instalado](https://tailscale.com/download) na sua máquina.
2.  Ter uma conta Tailscale configurada e o Funnel habilitado no painel de controle (ACLs).

### Passo a Passo

1.  **Inicie a aplicação** normalmente no seu terminal:
    ```bash
    npm start
    ```
    *(Certifique-se de que ela está rodando na porta 3000)*.

2.  **Ative o Funnel:**
    Em um novo terminal, execute o seguinte comando:
    ```bash
    tailscale funnel 3000
    ```
    > Obs.: Pode usar `tailscale funnel --bg 3000` para rodar em segundo plano e liberar o terminal.

3.  **Pronto!**
    O Tailscale irá gerar uma URL pública segura (ex: `https://seu-pc.nome-tailscale.ts.net`).
    Você pode enviar esse link para qualquer pessoa na internet, e elas poderão acessar o "Pizza com o Nelson" rodando diretamente do seu computador.

---

## 🤝 Como Contribuir

Contribuições são bem-vindas! Utilize o botão de **Feedback** dentro do app para reportar bugs ou sugerir melhorias.