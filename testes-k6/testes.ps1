# Testes k6 do Radar da Pesca (so visita paginas: nada e gravado no site)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force -Path 'resultados' | Out-Null
$env:K6_NO_USAGE_REPORT = 'true'

# k6 oficial (Grafana), guardado em D:\k6. Baixa so na primeira vez.
$versao = 'v1.2.3'
$k6 = "D:\k6\k6-$versao-windows-amd64\k6.exe"
if (-not (Test-Path $k6)) {
    Write-Host "Baixando o k6 $versao do site oficial para D:\k6 ..."
    New-Item -ItemType Directory -Force -Path 'D:\k6' | Out-Null
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $ProgressPreference = 'SilentlyContinue'
    $zip = "D:\k6\k6-$versao.zip"
    Invoke-WebRequest "https://github.com/grafana/k6/releases/download/$versao/k6-$versao-windows-amd64.zip" -OutFile $zip -UseBasicParsing
    Expand-Archive $zip 'D:\k6' -Force
    Remove-Item $zip
}

$env:URL = 'https://radardapesca.aquadastro.online'

Write-Host ''
Write-Host '==== TESTES DO RADAR DA PESCA (site no ar) ===='
Write-Host '1 - Teste rapido (20 segundos)'
Write-Host '2 - Seguranca'
Write-Host '3 - Visitas normais, 10 pessoas (2 minutos)'
Write-Host '4 - Seguranca COMPLETA (deixa voce 15 minutos sem entrar no /admin)'
$op = Read-Host 'Digite o numero'
$ErrorActionPreference = 'Continue'
$env:COMPLETO = ''
if ($op -eq '4') { $env:COMPLETO = 'sim' }
if ($op -eq '1') { $env:TIPO = 'fumaca' } elseif ($op -eq '3') { $env:TIPO = 'carga' }
if ($op -eq '2' -or $op -eq '4') { & $k6 run seguranca.js; $rel = 'resultados\seguranca.html' }
elseif ($op -eq '1' -or $op -eq '3') { & $k6 run desempenho.js; $rel = "resultados\desempenho-$($env:TIPO).html" }
else { Write-Host 'Opcao invalida.'; return }
if (Test-Path $rel) { Invoke-Item $rel }
