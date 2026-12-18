#!/usr/bin/env sh
# Instala o kit de economia de tokens no Claude Code, no nível do usuário
# (vale para todos os projetos atuais e futuros desta máquina).
# Uso:  sh install.sh            (roda tudo)
#       SKIP_CLIS=1 sh install.sh  (só os plugins do Claude Code)
set -u
MARKET="madrydigitaloficial-wq/claude-skills"
PLUGINS="roteador-agente strategic-compact graphify agent-browser token-cost hyperframes studio ffmpeg-skill motion-skills motion-video-director motion-graphics threejs-skills threejs-skill-package remotion"

have() { command -v "$1" >/dev/null 2>&1; }
step() { printf '\n==> %s\n' "$1"; }
fail=0

have claude || { echo "Claude Code (comando 'claude') não encontrado. Instale antes: https://code.claude.com"; exit 1; }

if [ "${SKIP_CLIS:-0}" != "1" ]; then
  if have npm; then
    step "CodeGraph (colbymchenry/codegraph)"
    npm i -g @colbymchenry/codegraph && codegraph install || { echo "!! CodeGraph falhou"; fail=1; }
    step "agent-browser (vercel-labs/agent-browser)"
    npm i -g agent-browser && agent-browser install || { echo "!! agent-browser falhou"; fail=1; }
  else
    echo "!! npm não encontrado: instale o Node.js (https://nodejs.org) e rode de novo para CodeGraph e agent-browser."; fail=1
  fi

  step "uv (usado pelo plugin Graphify)"
  if ! have uvx; then
    if have brew; then brew install uv
    elif have pipx; then pipx install uv
    elif have python3; then python3 -m pip install --user uv
    fi
  fi
  have uvx || { echo "!! uv não instalado. Veja https://docs.astral.sh/uv/ e rode de novo."; fail=1; }
  have python3 || { echo "!! python3 não encontrado: o token-cost precisa dele."; fail=1; }
  step "Ferramentas de vídeo: yt-dlp e Whisper (openai/whisper)"
  if have python3; then python3 -m pip install --user -U yt-dlp openai-whisper opencv-python || { echo "!! yt-dlp/Whisper falharam"; fail=1; }; fi

  step "Ghost Editor (kurbaitaev/ghost-editor) em ~/.claude/skills/ghost-editor"
  if [ -d "$HOME/.claude/skills/ghost-editor/.git" ]; then git -C "$HOME/.claude/skills/ghost-editor" pull --ff-only
  else git clone https://github.com/kurbaitaev/ghost-editor "$HOME/.claude/skills/ghost-editor"; fi && {
    bash "$HOME/.claude/skills/ghost-editor/scripts/link_skills.sh"
    python3 "$HOME/.claude/skills/ghost-editor/scripts/library_restore.py"
    bash "$HOME/.claude/skills/ghost-editor/scripts/doctor.sh" || true
  } || { echo "!! Ghost Editor falhou"; fail=1; }

  have ffmpeg && have ffprobe || { echo "!! FFmpeg não encontrado: o Studio e o HyperFrames precisam dele para renderizar (macOS: brew install ffmpeg · Linux: apt install ffmpeg)."; fail=1; }
fi

step "Marketplace pessoal ($MARKET)"
claude plugin marketplace add "$MARKET" 2>/dev/null || claude plugin marketplace update lorenzo-skills
for p in $PLUGINS; do
  step "Plugin $p"
  claude plugin install "$p@lorenzo-skills" --scope user || { echo "!! $p falhou"; fail=1; }
done

step "Pronto"
claude plugin list
[ $fail -eq 0 ] && echo "Tudo instalado. Reinicie o Claude Code." || echo "Terminou com avisos (veja as linhas com !!)."
echo "Em cada projeto de código, rode uma vez: codegraph init"
