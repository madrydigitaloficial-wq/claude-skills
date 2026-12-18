# Kit de economia de tokens (Claude Code)

Marketplace pessoal de plugins. Cada ferramenta é baixada do **seu repositório oficial**;
este repositório só guarda a lista (`.claude-plugin/marketplace.json`), a skill própria
(`roteador-agente`) e os instaladores.

| Plugin / ferramenta | Repositório oficial | Para que serve |
|---|---|---|
| CodeGraph (CLI + MCP) | [colbymchenry/codegraph](https://github.com/colbymchenry/codegraph) | Grafo do código: menos leituras de arquivo ao programar |
| graphify | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | Grafo de qualquer pasta (docs, PDFs, código) |
| strategic-compact | [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code) (`skills/strategic-compact`) | Diz quando compactar a sessão (`/compact`) |
| agent-browser | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Automação de navegador para agentes |
| token-cost | [peiris/token-cost](https://github.com/peiris/token-cost) | Contabiliza tokens e custo (`/token-cost`) |
| hyperframes | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) (`skills/`) | Vídeo a partir de HTML (MP4): legendas, animações, slideshows |
| roteador-agente | este repositório | Escolhe agente e intensidade antes de responder |

REA (`reverse-engineer-anything`) e Brag (`brag`, `brag-slim`) são skills da Anthropic que já vêm
na sua conta do Claude (prefixo `anthropic-skills:`); não precisam de instalação aqui.

## Instalar (uma vez por computador)

macOS / Linux:
```sh
git clone https://github.com/madrydigitaloficial-wq/claude-skills && sh claude-skills/install.sh
```
Windows (PowerShell):
```powershell
git clone https://github.com/madrydigitaloficial-wq/claude-skills; powershell -ExecutionPolicy Bypass -File claude-skills\install.ps1
```

Os plugins ficam no escopo **user**, então valem para todos os projetos atuais e futuros
daquele computador. Em cada projeto de código, rode `codegraph init` uma vez para criar o grafo.

Só plugins, sem instalar os CLIs: `SKIP_CLIS=1 sh install.sh`.

## Atualizar
```sh
claude plugin marketplace update lorenzo-skills
claude plugin update <plugin>@lorenzo-skills
codegraph upgrade
```

## Adicionar uma skill nova
Crie `plugins/<nome>/skills/<nome>/SKILL.md` e `plugins/<nome>/.claude-plugin/plugin.json`,
acrescente a entrada em `marketplace.json` e rode `claude plugin install <nome>@lorenzo-skills`.
Para uma ferramenta de outro repositório, use `"source": {"source": "github", "repo": "dono/repo"}`.
