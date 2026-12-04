# Yoté Digital (Web e Android)

Projeto de extensão do IFPI - Campus Angical (Análise e Desenvolvimento de Sistemas): o jogo de tabuleiro Yoté, da África Ocidental, como aplicação Web e aplicativo Android.

## Tecnologias

React, TypeScript, Vite, Tailwind CSS e Capacitor (APK). A partida é salva no próprio aparelho; a cópia em PostgreSQL (Supabase) é opcional.

## Como executar

Requer Node.js 22 ou superior.

```bash
npm install
npm run dev      # abre o jogo no navegador
npm test         # testes das regras e do salvamento
npm run build    # gera a versão Web em dist/
```

## Gerar o APK

**No Android Studio** (com o SDK do Android instalado):

```bash
npm run android:sync
npm run android:open
```

No Android Studio: *Build > Build App Bundle(s) / APK(s) > Build APK(s)*.
O arquivo fica em `android/app/build/outputs/apk/debug/app-debug.apk`.

**Pelo GitHub:** a cada push em `main` ou `dev`, a aba *Actions* executa os testes e disponibiliza o APK em *Artifacts*.

O APK gerado é de depuração, adequado para testes e demonstração. Publicar em loja exige um APK assinado.

## PostgreSQL (opcional)

1. Crie um projeto no Supabase e execute `src/app/infrastructure/database/schema.sql`.
2. Copie `.env.example` para `.env` e preencha a URL e a chave anônima.

O app não tem login: as partidas em andamento ficam acessíveis a quem tiver a chave anônima. Não grave dados pessoais.

## Arquitetura (Clean Architecture)

| Frente | Pasta em `src/app/` | Conteúdo |
| :-- | :-- | :-- |
| Domínio | `domain/` | Regras do Yoté em TypeScript puro |
| Infraestrutura | `infrastructure/` | Salvamento local e PostgreSQL |
| Aplicação | `application/` | Casos de uso e estado do jogo |
| Apresentação | `presentation/` | Telas e componentes React |

## Regras implementadas

- Tabuleiro 5x6, 12 peças por jogador, sorteio de quem começa.
- Por vez: colocar uma peça, mover uma casa (sem diagonal) ou saltar capturando.
- Cada salto dá o direito de retirar uma segunda peça adversária do tabuleiro. Se não houver nenhuma no tabuleiro, o bônus se perde.
- A captura não é obrigatória; a mesma peça pode continuar saltando.
- Vitória por eliminação ou bloqueio; se ambos estiverem bloqueados, vence quem tiver mais peças no tabuleiro.
- Empate: ambos com 3 peças ou menos e 20 jogadas sem captura (critério definido pela equipe para tornar o empate verificável).

## Fluxo de branches

`main` (versão estável) ← `dev` (integração) ← `feat/...` ou `fix/...`.
