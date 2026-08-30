# Jogópolis 🎮

Site educativo que eu fiz pra uma turma de **6º ano**: um lugar onde a criança
**cria o próprio jogo** (sem programar) e ainda aprende **como os videogames
surgiram**, com uma mini‑aula interativa sobre o Pac‑Man.

É tudo **HTML, CSS e JavaScript puro** — sem framework, sem build, sem servidor.
Roda abrindo um arquivo, e no ar é só um GitHub Pages.

---

## Por que eu fiz

Queria uma ferramenta em que o aluno pudesse **montar um jogo de plataforma 2D
inteiro só escolhendo peças**, testar na hora, salvar e mandar o link pra um
colega jogar. E, junto, uma parte que ensina que jogo também é **história e
tecnologia**, não só diversão. Daí saíram as duas partes do site.

---

## O que tem

### 🛠️ Criar Jogo
Um editor no‑code dividido em duas abas:

- **Personagem** — um avatar 2D desenhado em camadas (SVG) que atualiza ao vivo:
  8 classes de herói (cada uma já com traje, poder e emblema), sexo do
  personagem, 9 estilos de cabelo com 9 cores, tons de pele, expressões,
  4 estilos de traje, 12 superpoderes, acessórios e capa.

- **Mapa** — editor de blocos estilo Minecraft:
  - **Campanha de fases**: cada fase tem seu próprio cenário; o jogo passa de uma
    pra outra até zerar.
  - **5 temas prontos** (Floresta, Caverna, Castelo, Deserto, Neve) — escolheu o
    tema, a fase já vem montada pra editar por cima.
  - **Cada peça tem função de verdade**: gelo escorrega, TNT explode e perde
    tudo, mola dá pulo alto, chave abre porta, bandeira é checkpoint, cogumelo
    cura, lava/água/cacto tiram vida, e por aí vai.
  - **Objetivo configurável** (chegar no baú, pegar tudo, N itens, derrotar os
    mobs, sobreviver X segundos) e **combate configurável** (vida, dano, defesa).

- **Testar Jogo** — abre em **tela cheia**: plataforma 2D com boneco animado
  (andar, pular, atacar), parallax de fundo, câmera que segue o herói, mobs que
  patrulham, e as fases encadeadas até a tela de "você zerou".

- **Salvar e compartilhar** — os jogos ficam no navegador (seção "Meus Jogos" na
  home). Dá pra **exportar por código ou por link** (`...#jogo=CÓDIGO`); quem
  abre o link já entra jogando.

### 🕹️ Aventura Pac‑Man
Uma mini‑aula dentro de um fliperama, em 4 etapas:

1. **História** — 9 slides ilustrados (SVG) com **narração por voz** contando a
   origem do Pac‑Man (Namco, 1980, Toru Iwatani, a lenda da pizza, os 4
   fantasmas, o processador Z80, Assembly x linguagens de hoje).
2. **Vídeo** — um resumo em vídeo.
3. **Desafio** — quiz de 5 perguntas com explicação a cada resposta e um placar
   com ranking no fim.
4. **Jogar** — Pac‑Man de 3 fases (cada uma com música própria) num gabinete de
   arcade, com controle na tela, joystick do gabinete e teclado.

---

## Como está feito

| Decisão | Por quê |
|---|---|
| **Vanilla JS, sem framework nem build** | É um projeto de escola: quero que qualquer pessoa abra o `.html` e funcione, e que dê pra ler o código sem `node_modules`. |
| **Sons gerados na hora (Web Audio)** | Nenhum arquivo de áudio no repositório — bipes, música 8‑bit e efeitos são sintetizados em código. |
| **Narração com Web Speech API** | Usa a voz do próprio aparelho; se não tiver voz em português, o texto continua na tela. |
| **Avatar em SVG por camadas** | Cada parte (cabelo, tronco, braços…) é um grupo separado, então dá pra animar o boneco só com CSS. |
| **Salvar só no `localStorage`** | Sem backend. Separo *rascunho* (auto‑salvo) de *jogos salvos* (só entram no 💾), pra apagar funcionar de verdade. |
| **Compartilhar por link** | O jogo inteiro (herói + fases + combate) é serializado, comprimido em run‑length e virado base64 no `#jogo=` da URL. |
| **Pointer Events + `touch-action`** | Mesmos controles no mouse e no toque; segurar direcional anda, deslizar pula. |

### Estrutura

```
index.html          página única
css/estilo.css      todo o visual
js/audio.js          som retrô (Web Audio, sem arquivos)
js/criador.js        aba "Personagem" (avatar 2D)
js/mapa.js           aba "Mapa" + motor do jogo de plataforma 2D
js/salvar.js         salvar / "Meus Jogos" / compartilhar
js/arcade.js         Aventura Pac-Man (slides, quiz, jogo)
```

Ordem dos `<script>` (importa): `audio → criador → mapa → salvar → arcade`.

---

## Rodar

- **Local:** abrir o `index.html` no navegador. (No `file://`, o "Copiar link" gera
  um caminho local que só abre na sua máquina — pra compartilhar de verdade,
  hospede.)
- **No ar:** GitHub Pages — `Settings → Pages → Deploy from a branch → main / root`.
  URL: `https://SEU_USUARIO.github.io/SEU_REPO/`.

Precisa de internet só pra carregar a fonte (Google Fonts). O resto é tudo local.

---

## Compatibilidade

Navegadores atuais (Chrome, Edge, Firefox, Safari), desktop e celular
(retrato e paisagem). Usa Pointer Events, `requestAnimationFrame`,
`localStorage`, Web Audio e Web Speech.

---

## Estado atual

**Versão 1.0** — herói + campanha de fases + jogo de plataforma + salvar e
compartilhar + Aventura Pac‑Man.

**Pro 1.1:** música de fundo no modo plataforma, mais variedade de mobs
(aranha na parede, slime pulando), editor em 2 colunas no desktop, e versionar
os saves pra migração futura.

---

## Observações

- Os jogos salvos ficam **no navegador de quem criou** — trocar de máquina ou
  limpar os dados do site apaga. Pra levar um jogo, use o **código/link**.
- O botão "Enviar resultado" do quiz é um espaço reservado (a ideia é ligar num
  Google Forms depois).
