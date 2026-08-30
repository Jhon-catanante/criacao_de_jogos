# Como hospedar o Jogópolis no GitHub Pages — passo a passo (na mão)

Guia pra colocar o site no ar do zero, do jeito que um dev faz: criar o repositório,
subir os arquivos com Git e ligar o GitHub Pages. Feito pra **Windows + PowerShell**.

A pasta do projeto é: `c:\aula_6ano_game`
Estrutura que vai pro ar:

```
c:\aula_6ano_game\
├── index.html
├── .nojekyll            (arquivo vazio — pede pro Pages não processar como blog)
├── .gitignore
├── README.md
├── HOSPEDAR.md
├── MANUAL-CRIAR-JOGO.md
├── MANUAL-AVENTURA-PACMAN.md
├── css\
│   └── estilo.css
└── js\
    ├── audio.js
    ├── criador.js
    ├── mapa.js
    ├── salvar.js
    └── arcade.js
```

> **Regra de ouro:** o `index.html` tem que ficar na **raiz** do repositório
> (não dentro de uma subpasta), com `css\` e `js\` do lado dele.

---

## 0. Pré-requisitos (uma vez só)

### 0.1 Conta no GitHub
Crie em <https://github.com/signup> se ainda não tiver.

### 0.2 Git instalado
Você já tem (`git version 2.53...`). Se um dia precisar reinstalar: <https://git-scm.com/download/win>.

Confirme no PowerShell:
```powershell
git --version
```

### 0.3 Identidade do Git (uma vez por máquina)
```powershell
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
```
Use **o mesmo e-mail da conta do GitHub** (assim os commits aparecem com seu perfil).

### 0.4 Deixar `main` como branch padrão (opcional, recomendado)
```powershell
git config --global init.defaultBranch main
```

---

## 1. Criar o repositório no GitHub (pelo site)

1. Entre no GitHub → botão **New** (ou <https://github.com/new>).
2. **Repository name:** `jogopolis` (ou o nome que quiser — sem espaços, sem acento).
3. **Description:** `Jogópolis - criador de jogos + Aventura Pac-Man` (opcional).
4. Visibilidade: **Public** (o GitHub Pages grátis exige público, ou conta Pro).
5. **NÃO marque nada** em "Initialize this repository with…"
   (nada de README, nada de .gitignore, nada de license — os arquivos já estão no seu PC).
6. **Create repository**.
7. Na tela seguinte, copie a URL HTTPS do repo. Fica assim:
   `https://github.com/SEU_USUARIO/jogopolis.git`

---

## 2. Transformar a pasta local em repositório e subir

Abra o PowerShell **na pasta do projeto**:
```powershell
cd c:\aula_6ano_game
```

### 2.1 Inicializar
```powershell
git init
git branch -M main
```

### 2.2 Conferir o que vai subir
```powershell
git status
```
Deve listar `index.html`, `css/`, `js/`, os `.md`, `.gitignore`, `.nojekyll`.
Se aparecer alguma pasta estranha (ex.: `.vscode/`), ela está no `.gitignore` e não vai — ok.

### 2.3 Primeiro commit
```powershell
git add .
git commit -m "Jogópolis 1.0"
```

### 2.4 Ligar no repositório do GitHub e enviar
Troque a URL pela sua:
```powershell
git remote add origin https://github.com/SEU_USUARIO/jogopolis.git
git push -u origin main
```

**Sobre o login:** o GitHub não aceita mais senha no push.
Na primeira vez, o **Git Credential Manager** (vem junto no Git for Windows) abre uma
janela do navegador: faça login no GitHub e autorize. Pronto, ele guarda e não pede de novo.

> Se por algum motivo pedir usuário/senha no terminal: no campo senha use um
> **Personal Access Token** (GitHub → Settings → Developer settings → Personal access
> tokens → Tokens (classic) → Generate new token → marque o escopo `repo`).

### 2.5 Conferir
Recarregue a página do repositório no GitHub — os arquivos devem estar lá.

---

## 3. Ligar o GitHub Pages

1. No repositório: aba **Settings**.
2. Menu lateral: **Pages**.
3. Em **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` · pasta: `/ (root)` → **Save**
4. Espere ~30 s a 2 min (dá pra acompanhar na aba **Actions**, aparece um deploy "pages build and deployment").
5. Volte em **Settings → Pages**: aparece
   **"Your site is live at `https://SEU_USUARIO.github.io/jogopolis/`"**.

Abra essa URL. Deve carregar o Jogópolis.

> Como o site fica numa **subpasta** (`/jogopolis/`), é essencial que os caminhos dos
> arquivos sejam **relativos** — e já são (`href="css/estilo.css"`, `src="js/audio.js"`…).
> Nunca troque por caminho começando com `/` (isso quebraria no Pages).

---

## 4. Testar de verdade

Na URL pública (HTTPS), verifique:

- [ ] Página inicial abre, botões animam.
- [ ] **Criar Jogo Novo** → monta herói, edita mapa, **Testar Jogo** entra em tela cheia.
- [ ] **💾 Salvar** → jogo aparece em **Meus Jogos**.
- [ ] **🔗 Compartilhar → Copiar link** → cole numa **aba anônima**: tem que abrir *jogando*.
- [ ] **Apagar** um jogo → recarregar → continua apagado.
- [ ] **Aventura Pac-Man** → slides, narração (🔊), quiz, jogo.
- [ ] Repetir no **celular** (retrato e paisagem).

---

## 5. Atualizar o site depois

Toda vez que mudar um arquivo:
```powershell
cd c:\aula_6ano_game
git add .
git commit -m "descreva o que mudou"
git push
```
O Pages republica sozinho em ~1 min.
No navegador, force o recarregamento sem cache: **Ctrl + F5** (ou Ctrl + Shift + R).

---

## 6. Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| **404** na URL do Pages | `index.html` não está na raiz, ou Pages ainda não terminou | Confirme que `index.html` está na raiz do repo; espere o deploy em **Actions**. |
| Página abre **sem estilo / sem funcionar** | Caminho de arquivo com maiúscula/minúscula errada | O Pages roda em Linux (**diferencia maiúsculas**). Os nomes reais são `css/estilo.css`, `js/audio.js`, `js/criador.js`, `js/mapa.js`, `js/salvar.js`, `js/arcade.js`. Os `<link>`/`<script>` no `index.html` têm que bater **exatamente**. |
| Mudou o código mas o site **não atualiza** | Cache do navegador ou do CDN do Pages | **Ctrl + F5**; espere 1–2 min; teste em aba anônima. |
| `git push` diz **"Authentication failed"** | Login não concluído | Refaça o login na janela do navegador; ou gere um Personal Access Token (escopo `repo`) e use como senha. |
| `git push` diz **"remote origin already exists"** | Rodou `git remote add` duas vezes | `git remote set-url origin https://github.com/SEU_USUARIO/jogopolis.git` |
| `git push` diz **"failed to push some refs"** / "fetch first" | O repo remoto tem commit que o local não tem (ex.: criou com README) | `git pull --rebase origin main` e depois `git push`. (Da próxima vez, crie o repo **vazio**.) |
| "Copiar link" gera `file:///C:/...` | Você abriu o `index.html` local, não a URL do Pages | Use sempre a URL `https://SEU_USUARIO.github.io/jogopolis/`. |
| Narração do Pac-Man muda de voz / não fala | Vozes do sistema | Normal — usa a voz do aparelho; se não houver pt-BR, o texto segue na tela. |

---

## 7. Extras (opcional)

### 7.1 Deixar o site na raiz (sem `/jogopolis/`)
Crie o repositório com o nome **`SEU_USUARIO.github.io`**. Aí o Pages serve em
`https://SEU_USUARIO.github.io/` direto. (Só pode ter um repo desses por conta.)

### 7.2 Domínio próprio
Settings → Pages → **Custom domain** → digite `jogo.seudominio.com` → Save.
No seu provedor de DNS, crie um **CNAME** apontando pra `SEU_USUARIO.github.io`.
Marque **Enforce HTTPS** quando liberar.

### 7.3 Link curto pra compartilhar
A URL do Pages já serve. Se quiser encurtar (ex.: pra QR code na sala), use um
encurtador (is.gd, TinyURL) por cima da URL pública.

---

## 8. Resumo (cola rápida)

```powershell
# uma vez
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"

# na pasta do projeto
cd c:\aula_6ano_game
git init
git branch -M main
git add .
git commit -m "Jogópolis 1.0"
git remote add origin https://github.com/SEU_USUARIO/jogopolis.git
git push -u origin main

# GitHub → Settings → Pages → Source: Deploy from a branch → main / (root) → Save
# URL: https://SEU_USUARIO.github.io/jogopolis/

# atualizar depois
git add .
git commit -m "o que mudou"
git push
```
