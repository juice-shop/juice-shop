# Juice Shop (mini)

Recorte mínimo do [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) para demonstrar o pipeline de auditoria de segurança em aula. Contém vulnerabilidades intencionais: não exponha em rede pública.

```sh
npm install
npm run build && npm start   # http://localhost:3000 (página estática em public/)
npm test
```

| Método | Rota |
|---|---|
| POST | `/rest/user/login` |
| GET | `/rest/user/whoami` |
| GET | `/rest/products/search?q=` |
| GET | `/api/Products` |
| POST | `/api/Products` |
| PUT | `/api/Products/:id` |

Usuários seed: `data/datacreator.ts`.
