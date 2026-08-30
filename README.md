# Jogópolis 🎮

Site educativo com **duas partes**:

| Parte | O que é |
|---|---|
| **🕹️ Aventura Pac‑Man** | Mini‑aula interativa: a história do Pac‑Man em slides + vídeo + quiz, e no fim um Pac‑Man de 3 fases num fliperama. |
| **🛠️ Criar Jogo** | Editor onde a criança monta o próprio herói e uma campanha de fases 2D (estilo Mario/obby) e joga em tela cheia. Salva no navegador e compartilha por link. |

Tudo é **HTML + CSS + JavaScript puro**, sem build e sem servidor. Só a fonte (Google Fonts) vem da internet.

---

## Estrutura

```
index.html          página única
css/estilo.css      todo o visual
js/audio.js          sons retrô (gerados na hora, sem arquivos)
js/criador.js        aba "Personagem" (avatar 2D em camadas)
js/mapa.js           aba "Mapa" + motor do jogo de plataforma 2D
js/salvar.js         salvar / "Meus Jogos" / compartilhar
js/arcade.js         Aventura Pac-Man (slides, quiz, jogo)
MANUAL-CRIAR-JOGO.md          manual da parte "Criar Jogo"
MANUAL-AVENTURA-PACMAN.md     manual da parte "Aventura Pac-Man"
```

Ordem dos `<script>` no `index.html` (importa): `audio → criador → mapa → salvar → arcade`.

---

## Rodar localmente

Abrir o `index.html` no navegador já funciona.
Só um detalhe: no `file://` o botão **"Copiar link"** gera um link `file:///C:/...` que só abre na sua máquina — pra compartilhar de verdade, hospede (abaixo).

---

## Hospedar no GitHub Pages

> Passo a passo detalhado (Git na mão, no Windows/PowerShell, com solução de
> problemas): **[`HOSPEDAR.md`](HOSPEDAR.md)**. Resumo abaixo.

1. Crie um repositório no GitHub e suba **estes arquivos na raiz** (o `index.html` tem que ficar na raiz, com as pastas `css/` e `js/` do lado).
   ```
   git init
   git add .
   git commit -m "Jogópolis 1.0"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
   git push -u origin main
   ```
2. No GitHub: **Settings → Pages**.
3. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
4. **Branch:** `main` · **Folder:** `/ (root)` → **Save**.
5. Aguarde ~1 min. A URL aparece no topo da página:
   `https://SEU_USUARIO.github.io/SEU_REPO/`

Pronto. Como o GitHub Pages serve por **HTTPS**, funcionam:
- tela cheia de verdade;
- copiar código/link (área de transferência);
- abrir link `...#jogo=CÓDIGO` já entrando no jogo compartilhado.

### Atualizar depois
```
git add .
git commit -m "ajustes"
git push
```
O Pages republica sozinho.

---

## Onde os jogos ficam salvos

No **`localStorage` do navegador de quem criou** (não vai pra nenhum servidor):

- `jogopolis:draft` — rascunho do que está sendo editado (auto‑salvo a cada 4 s).
- `jogopolis:games` — os jogos que a criança salvou no 💾 (aparecem em "Meus Jogos").

Trocar de navegador/computador ou limpar os dados do site **apaga os jogos locais**. Pra levar um jogo pra outro lugar, use **🔗 Compartilhar** (gera um código/link que carrega o jogo inteiro).

---

## Compatibilidade

Navegadores atuais (Chrome, Edge, Firefox, Safari), desktop e celular. Usa Pointer Events, `requestAnimationFrame`, `localStorage`, Web Audio e Web Speech (narração do Pac‑Man; se a voz não existir, o texto continua na tela).

---

## Versão

**1.0** — herói + campanha de fases + jogo de plataforma + salvar/compartilhar + Aventura Pac‑Man.

Ideias pro 1.1: música no modo plataforma, mais variedade de mobs, editor em 2 colunas no desktop, migração de saves por versão.
