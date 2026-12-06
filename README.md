# Jogópolis

Plataforma web educativa em que o aluno **cria o próprio jogo de plataforma 2D sem programar** e aprende a história dos videogames em uma aula interativa dentro de um fliperama.

**Acesse:** https://jhon-catanante.github.io/criacao_de_jogos/

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Web Audio API](https://img.shields.io/badge/Web_Audio_API-333)
![GitHub Pages](https://img.shields.io/badge/deploy-GitHub_Pages-222?logo=github)

---

## Contexto

Desenvolvi o Jogópolis sozinho para a **Feira de Profissões** de uma escola da rede estadual de São Paulo, com foco nas turmas de **6º ano do Ensino Fundamental**.

A proposta da feira era mostrar o que um profissional de tecnologia faz na prática. Em vez de apresentar slides sobre desenvolvimento de jogos, coloquei os alunos para **construir e jogar o próprio jogo** no estande: montar o herói, desenhar as fases, testar, ajustar e compartilhar com os colegas. O mesmo ciclo de criar, testar e iterar que existe no trabalho de um desenvolvedor.

Os requisitos vieram do ambiente da feira:

- **Funcionar em qualquer equipamento da escola**, sem instalação, sem login e sem servidor.
- **Interface para crianças de 11 anos**: tudo por clique ou toque, nenhum texto de código.
- **Resultado imediato**: o aluno monta e joga em poucos minutos.
- **Conteúdo além do entretenimento**: uma trilha que ensina que jogo é história, engenharia e computação.

---

## Funcionalidades

### Criar Jogo: editor no-code

**Personagem.** Avatar 2D em SVG por camadas, atualizado em tempo real: 8 classes de herói (cada uma com traje, poder e emblema), 9 estilos e 9 cores de cabelo, tons de pele, expressões, 4 trajes, 12 superpoderes, acessórios e capa.

**Mapa.** Editor de blocos em grade:

- Campanha com várias fases, cada uma com cenário próprio, encadeadas até o final do jogo.
- 5 temas prontos (Floresta, Caverna, Castelo, Deserto, Neve) que servem de ponto de partida para edição.
- Peças com comportamento real: gelo escorrega, mola impulsiona, TNT explode, chave abre porta, bandeira salva checkpoint, cogumelo cura, lava, água e cacto causam dano.
- Objetivo configurável (chegar ao baú, coletar itens, derrotar inimigos, sobreviver por tempo) e combate configurável (vida, dano, defesa).

**Teste em tela cheia.** Motor de plataforma com personagem animado (andar, pular, atacar), parallax, câmera que acompanha o herói e inimigos com patrulha.

**Salvar e compartilhar.** Os jogos ficam salvos no navegador e podem ser exportados por código ou por link. Quem abre o link já entra jogando.

### Aventura Pac-Man: aula em formato de fliperama

1. **História**: 9 slides ilustrados com narração por voz sobre a origem do Pac-Man (Namco, 1980), o hardware da época (processador Z80) e a diferença entre Assembly e as linguagens atuais.
2. **Vídeo**: resumo do conteúdo.
3. **Desafio**: quiz com explicação a cada resposta e ranking ao final.
4. **Jogar**: Pac-Man com 3 fases, trilha própria por fase e controles por toque, joystick virtual e teclado.

O jogo é uma implementação própria, feita para fins educativos. Não usa arte, sons ou código originais.

---

## Decisões técnicas

| Decisão | Motivo |
|---|---|
| HTML, CSS e JavaScript sem framework e sem etapa de build | Funciona em qualquer navegador da escola só abrindo a página. Sem dependências para instalar ou manter. |
| Áudio sintetizado com Web Audio API | Nenhum arquivo de som no repositório: efeitos e músicas 8-bit são gerados em código, o que reduz o peso da página. |
| Narração com Web Speech API | Usa a voz do próprio dispositivo; quando não há voz em português, o texto segue visível na tela. |
| Avatar em SVG por camadas | Cada parte do corpo é um grupo independente, o que permite customizar e animar com CSS. |
| Persistência em `localStorage` | Sem backend e sem coleta de dados dos alunos. Rascunho automático separado dos jogos salvos explicitamente. |
| Compartilhamento pela URL | O jogo inteiro (herói, fases e regras) é serializado, compactado com run-length encoding e codificado em Base64 no fragmento `#jogo=`. |
| Pointer Events e `touch-action` | Os mesmos controles funcionam com mouse e toque, em desktop, tablet e celular. |

### Estrutura

```
index.html        página única
css/estilo.css    estilos
js/audio.js       síntese de som (Web Audio)
js/criador.js     editor de personagem
js/mapa.js        editor de mapa e motor de plataforma 2D
js/salvar.js      persistência, "Meus Jogos" e compartilhamento
js/arcade.js      Aventura Pac-Man (slides, quiz e jogo)
```

Os scripts são carregados nesta ordem: `audio → criador → mapa → salvar → arcade`.

---

## Privacidade

O site não tem cadastro, não coleta dados pessoais e não envia informações a nenhum servidor. Tudo o que o aluno cria fica no próprio navegador.

---

## Roadmap

- Novo jogo na trilha histórica do fliperama.
- Música de fundo no modo plataforma.
- Novos inimigos (aranha de parede, slime saltador).
- Editor em duas colunas no desktop.
- Versionamento do formato de save para migrações futuras.

---

## Autor

**João Victor Catanante**, desenvolvedor e professor de Desenvolvimento de Sistemas na rede estadual de São Paulo.

[GitHub](https://github.com/Jhon-catanante)
