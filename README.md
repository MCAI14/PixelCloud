# PixelCloud ☁️

**English:** PixelCloud is your private file cloud (Pixel Corporation, parent company of C_A Studios), using the same account as C_A OS. Honest limits: **5 MB per file, 25 MB per account**. The site is **English by default**; Portuguese browsers get Portuguese, and anyone can switch with the **PT | EN** toggle (or `?lang=en` / `?lang=pt`). The detailed notes below are in Portuguese.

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

## Sincronização em segundo plano no C_A OS

No C_A OS 27.12.52+, a pasta `~/PixelCloud` sincroniza sozinha com esta
cloud (opt-in, desligada por defeito): `cao-pixelcloud entrar` (só fica o
token de sessão, nunca a palavra-passe) e `cao-pixelcloud ligar`. Usa o
mesmo formato `pc-meta-`/`pc-data-` deste site, com fila offline e
conflitos guardados dos dois lados.

**Passo único do Miguel para o site ficar no ar:** GitHub → repo
`MCAI14/PixelCloud` → Settings → Pages → Source: branch `main`, pasta
`/` → Save. Até lá, `https://mcai14.github.io/PixelCloud/` dá 404
(verificado a 29 dez 2026). Alternativa: Netlify com publish `.`.

## Histórico

A versão antiga era uma app React/Vite em `src/` com o `index.html` dentro
de `public/` (o Vite não a encontrava → site em branco) e uploads para
Firebase Storage + coleção `files` sem regras (recusados). Fica como
protótipo legado; o site que funciona é o `index.html` da raiz.
