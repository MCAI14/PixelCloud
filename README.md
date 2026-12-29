# PixelCloud ☁️

A tua cloud de ficheiros — Pixel Corporation (empresa-mãe da C_A Studios).

**Site:** `index.html` na raiz (site estático, sem build). Publica-se tal como
está no GitHub Pages (Settings → Pages → branch `main`, pasta `/`) ou no
Netlify (publish directory `.`, ver `netlify.toml`).

## Como funciona (a sério)

- **Sessão real** com a mesma conta do C_A OS (Firebase Auth, projeto
  `pixelcloudarchive`). Criar conta pede palavra-passe de 12+ caracteres;
  recuperação por email incluída.
- **Ficheiros reais e privados:** cada ficheiro é dividido em blocos e
  guardado no espaço `users/{uid}/sync` do dono no Firestore — as regras já
  publicadas só deixam o dono ler/escrever, por isso funciona sem colar
  regras novas e ninguém vê os ficheiros de outra pessoa.
- Arrastar-e-largar ou escolher, pastas (Geral/Documentos/Fotos/Escola/
  Minecraft/Outros), pesquisa, pré-visualização (imagem/PDF/texto),
  descarregar, renomear e apagar, com barra de armazenamento.
- **Limites honestos:** 5 MB por ficheiro e 25 MB por conta. O Firebase
  Storage clássico exigiria plano pago (Blaze) neste projeto; os blocos no
  Firestore são a via grátis real. Sem links públicos de partilha por agora.

## Histórico

A versão antiga era uma app React/Vite em `src/` com o `index.html` dentro
de `public/` (o Vite não a encontrava → site em branco) e uploads para
Firebase Storage + coleção `files` sem regras (recusados). Fica como
protótipo legado; o site que funciona é o `index.html` da raiz.
