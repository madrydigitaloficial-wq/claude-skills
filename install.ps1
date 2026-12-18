# Instala o kit de economia de tokens no Claude Code (Windows), nível do usuário.
# Uso:  powershell -ExecutionPolicy Bypass -File install.ps1
$Market  = "madrydigitaloficial-wq/claude-skills"
$Plugins = "roteador-agente","strategic-compact","graphify","agent-browser","token-cost","hyperframes","studio","ffmpeg-skill","motion-skills","motion-video-director","motion-graphics","threejs-skills","threejs-skill-package","remotion"
function Have($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
if (-not (Have "claude")) { Write-Host "Claude Code não encontrado: https://code.claude.com"; exit 1 }

if ($env:SKIP_CLIS -ne "1") {
  if (Have "npm") {
    Write-Host "`n==> CodeGraph";      npm i -g @colbymchenry/codegraph; codegraph install
    Write-Host "`n==> agent-browser";  npm i -g agent-browser; agent-browser install
  } else { Write-Host "!! Instale o Node.js (https://nodejs.org) para CodeGraph e agent-browser." }
  if (-not (Have "uvx")) {
    if (Have "winget") { winget install --id astral-sh.uv -e } else { Write-Host "!! Instale o uv: https://docs.astral.sh/uv/" }
  }
  if (-not (Have "python3") -and -not (Have "python")) { Write-Host "!! O token-cost precisa de Python 3." }
  $py = if (Have "python") { "python" } elseif (Have "python3") { "python3" } else { $null }
  if ($py) { Write-Host "`n==> yt-dlp e Whisper"; & $py -m pip install --user -U yt-dlp openai-whisper opencv-python }
  if (Have "git") {
    $ge = Join-Path $HOME ".claude\skills\ghost-editor"
    Write-Host "`n==> Ghost Editor (kurbaitaev/ghost-editor; feita para Mac, porte Windows comunitário)"
    if (Test-Path (Join-Path $ge ".git")) { git -C $ge pull --ff-only } else { git clone https://github.com/kurbaitaev/ghost-editor $ge }
    if ($py) { & $py (Join-Path $ge "scripts\library_restore.py") }
  }
  if (-not (Have "ffmpeg")) {
    if (Have "winget") { winget install --id Gyan.FFmpeg -e } else { Write-Host "!! Instale o FFmpeg: o Studio e o HyperFrames precisam dele para renderizar." }
  }
}

Write-Host "`n==> Marketplace pessoal"
claude plugin marketplace add $Market
if ($LASTEXITCODE -ne 0) { claude plugin marketplace update lorenzo-skills }
foreach ($p in $Plugins) { Write-Host "`n==> Plugin $p"; claude plugin install "$p@lorenzo-skills" --scope user }
claude plugin list
Write-Host "Reinicie o Claude Code. Em cada projeto de código, rode uma vez: codegraph init"
