# Aura Web

Aura Web é uma aplicação front-end desenvolvida com **React** e **Vite**, projetada para oferecer uma interface de usuário moderna e responsiva. O projeto inclui funcionalidades de dashboard com visualização de dados e um sistema de autenticação.

## 🚀 Tecnologias Utilizadas

Este projeto foi construído utilizando as seguintes tecnologias:

- **[React](https://react.dev/) (v19)** - Biblioteca JavaScript para criação de interfaces de usuário.
- **[Vite](https://vitejs.dev/) (v8)** - Ferramenta de build super rápida e servidor de desenvolvimento.
- **[Tailwind CSS](https://tailwindcss.com/) (v4)** - Framework CSS utilitário para estilização rápida e responsiva.
- **[Recharts](https://recharts.org/)** - Biblioteca de gráficos para React, utilizada no Dashboard para visualização de dados.
- **[ESLint](https://eslint.org/)** - Linter para garantir a qualidade do código.

## 📂 Estrutura do Projeto

Abaixo está a estrutura principal de diretórios do projeto:

```bash
/aura-web
├── public/               # Arquivos estáticos servidos diretamente
├── src/                  # Código-fonte da aplicação
│   ├── assets/           # Imagens, ícones e outros assets estáticos
│   ├── components/       # Componentes React reutilizáveis (Ex: Dashboard, Login, ControlCard)
│   ├── data/             # Arquivos de dados estáticos ou mocks (Ex: auditResults.json)
│   ├── App.jsx           # Componente raiz da aplicação
│   ├── main.jsx          # Ponto de entrada (entry point) do React
│   └── index.css         # CSS global da aplicação e importação do Tailwind
├── index.html            # Arquivo HTML principal
├── package.json          # Dependências e scripts do projeto
├── vite.config.js        # Configurações do Vite
└── eslint.config.js      # Configurações do ESLint
```

## ⚙️ Pré-requisitos

Antes de iniciar, certifique-se de ter instalado em sua máquina:

- [Node.js](https://nodejs.org/) (recomendamos a versão LTS)
- Um gerenciador de pacotes como `npm`, `yarn` ou `pnpm`.

## 📦 Instalação e Execução

Siga os passos abaixo para rodar o projeto localmente:

1.  **Clone o repositório** (se aplicável) e acesse a pasta do projeto:

    ```bash
    cd aura-web
    ```

2.  **Instale as dependências**:

    ```bash
    npm install
    # ou yarn install / pnpm install
    ```

3.  **Inicie o servidor de desenvolvimento**:

    ```bash
    npm run dev
    # ou yarn dev / pnpm dev
    ```

4.  Acesse a aplicação no navegador através do endereço local fornecido pelo Vite (geralmente `http://localhost:5173`).

## 📜 Scripts Disponíveis

No diretório do projeto, você pode rodar os seguintes comandos:

- `npm run dev`: Inicia o servidor de desenvolvimento.
- `npm run build`: Cria uma versão de produção otimizada da aplicação na pasta `dist`.
- `npm run lint`: Analisa o código em busca de erros e problemas de estilo com o ESLint.
- `npm run preview`: Inicia um servidor local para visualizar a build de produção.
