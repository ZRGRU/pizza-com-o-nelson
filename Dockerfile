# ==================================
# ESTÁGIO 1: BUILD (Instala dependências e roda o build)
# ==================================
FROM node:20 AS builder

# Define o diretório de trabalho dentro do container
WORKDIR /app

# Copia os arquivos de configuração (package.json e package-lock.json)
# Isso permite que o Docker use o cache para a instalação das dependências
COPY package*.json ./

# Roda o npm install
RUN npm install

# Copia o restante do código
COPY . .

# Roda o comando de build (npm run build)
RUN npm run build

# ==================================
# ESTÁGIO 2: PRODUCTION (Execução)
# ==================================
# Usamos uma imagem menor e mais leve para o ambiente de produção
FROM node:20-slim AS production

# Define o diretório de trabalho
WORKDIR /app

# Copia os arquivos essenciais para rodar a aplicação:
# 1. package.json (para o npm start)
COPY --from=builder /app/package*.json ./

# 2. Copia os arquivos gerados (o resultado do build) e as dependências (node_modules)
# Se seu build gera arquivos em uma pasta específica (ex: 'dist' ou 'build'),
# você pode copiar apenas essa pasta para reduzir o tamanho.
# Por simplicidade, vamos copiar todo o diretório de trabalho do estágio 'builder'.
COPY --from=builder /app /app

# Expondo a porta que sua aplicação utiliza (mude 3000 se for diferente)
EXPOSE 3000

# Comando que será executado quando o container iniciar (npm start)
CMD ["npm", "start"]