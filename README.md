# PixelCloud ☁️

**English:** PixelCloud is your private file cloud (Pixel Corporation, parent company of C_A Studios), using the same account as C_A OS. Honest limits: **10 MB per file, 50 MB per account**, with a global ~800 MB guard: when the shared free Firestore project fills up, new uploads pause (downloads and deletes keep working). The site is **English by default**; Portuguese browsers get Portuguese, and anyone can switch with the **PT | EN** toggle (or `?lang=en` / `?lang=pt`). Live at https://pixcloud.netlify.app. The detailed notes below are in Portuguese.

A tua cloud de ficheiros — Pixel Corporation (empresa-mãe da C_A Studios).

**Site ao vivo:** https://pixcloud.netlify.app — `index.html` na raiz
(site estático, sem build), publicado no Netlify (publish directory `.`,
ver `netlify.toml`).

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
- **Limites honestos:** 10 MB por ficheiro e 50 MB por conta, para todos. Blocos de 700 KB em Bytes crus (sem base64), gzip quando compensa e deduplicação por SHA-256 dentro da conta (cópia = 0 bytes novos). Guarda global de ~800 MB: o Firestore grátis dá ~1 GiB para o projeto inteiro (partilhado com a app/mensagens), por isso ao encher os uploads novos pausam com aviso — descarregar e apagar continua a funcionar. Espaço infinito seria mentira; o salto real seria Cloudflare R2 com conta de adulto. O Firebase
  Storage clássico exigiria plano pago (Blaze) neste projeto; os blocos no
  Firestore são a via grátis real. Sem links públicos de partilha por agora.

## Sincronização em segundo plano no C_A OS

No C_A OS 27.12.52+, a pasta `~/PixelCloud` sincroniza sozinha com esta
cloud (opt-in, desligada por defeito): `cao-pixelcloud entrar` (só fica o
token de sessão, nunca a palavra-passe) e `cao-pixelcloud ligar`. Usa o
mesmo formato `pc-meta-`/`pc-data-` deste site, com fila offline e
conflitos guardados dos dois lados.

**No ar:** https://pixcloud.netlify.app (Netlify, publish `.`).
O endereço antigo do GitHub Pages, `mcai14.github.io/PixelCloud`, nunca
foi ativado e não deve ser usado.

## Histórico

A versão antiga era uma app React/Vite em `src/` com o `index.html` dentro
de `public/` (o Vite não a encontrava → site em branco) e uploads para
Firebase Storage + coleção `files` sem regras (recusados). Fica como
protótipo legado; o site que funciona é o `index.html` da raiz.

## PWA (31 dez 2026)

Instalável como app (manifest + service worker + botão "Instalar app" quando o browser o permite; no iPhone: Partilhar → Adicionar ao ecrã principal). Offline abre a shell/página offline; **nenhum ficheiro nem dado privado é guardado em cache** — Firebase e pedidos de dados nunca são intercetados pelo service worker, só a shell estática do próprio site. Ícones SVG (o push por snapshot não leva binários PNG 192/512; se um browser antigo recusar instalar, é esse o limite).
