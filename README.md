# DF METAIS

Sistema profissional para consulta de preços e controle de estoque de acessórios para cortinas.

## Stack

- **React 19** + TypeScript
- **Tailwind CSS 4**
- **Vite 6**

## Como executar

```bash
npm install
npm run dev
```

Acesse [http://localhost:5173](http://localhost:5173) no navegador.

## Estrutura

```
src/
├── components/
│   ├── Background.tsx    # Fundo premium com efeitos visuais
│   ├── Logo.tsx          # Logotipo SVG da marca
│   ├── SplashScreen.tsx  # Tela de abertura animada
│   └── LoginScreen.tsx   # Tela de login
├── App.tsx               # Controle de navegação splash → login
├── index.css             # Tema, animações e utilitários
└── main.tsx
```

## Identidade visual

| Elemento | Cor |
|---|---|
| Fundo navy | `#0a1628` |
| Azul principal | `#1a3a6b` |
| Azul cortina | `#1e4d8c` |
| Prata | `#c0c8d4` |
| Destaque | `#2563eb` |

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Preview do build |
