$ErrorActionPreference = 'Stop'
$python = Join-Path $HOME '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
if (!(Test-Path -LiteralPath $python)) { $python = (Get-Command python.exe).Source }
& $python -u (Join-Path $PSScriptRoot 'serve.py')
exit $LASTEXITCODE
