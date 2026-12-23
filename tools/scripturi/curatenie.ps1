# Lada cu discografii - curatenie
# Gaseste tot ce nu mai foloseste site-ul, iti arata lista si sterge doar daca raspunzi D.
# Nu atinge nimic din ce foloseste site-ul (verifica in data.js ce coperti animate si ce fisiere din date/ sunt in uz).

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
Set-Location $root

$data = Join-Path $root 'public\data.js'
if (-not (Test-Path $data)) { Write-Host 'Nu gasesc public\data.js. Scriptul trebuie sa stea in tools\scripturi\ din folderul proiectului.'; exit 1 }
$t = Get-Content -Raw -Encoding UTF8 $data

$items = New-Object System.Collections.ArrayList
function Add-Item($path, $why) {
  if (Test-Path -LiteralPath $path) {
    $it = Get-Item -LiteralPath $path -Force
    if ($it.PSIsContainer) { $size = (Get-ChildItem -LiteralPath $path -Recurse -Force -File | Measure-Object Length -Sum).Sum }
    else { $size = $it.Length }
    if (-not $size) { $size = 0 }
    [void]$items.Add([pscustomobject]@{ Path = $it.FullName; Rel = $it.FullName.Substring($root.Length + 1); Size = $size; Why = $why })
  }
}

# 1. Originalele mari ale copertilor animate (site-ul foloseste doar varianta comprimata <id>.mp4)
Get-ChildItem 'public\animate' -File -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -like '*_artwork_square*' -or $_.Name -like '*_animated_square*' } |
  ForEach-Object { Add-Item $_.FullName 'original coperta animata' }

# 2. Coperti animate comprimate pe care data.js nu le mai foloseste
$anim = @{}
foreach ($m in [regex]::Matches($t, 'animate/([^"\\]+\.mp4)')) { $anim[$m.Groups[1].Value] = 1 }
if ($anim.Count -gt 10) {
  Get-ChildItem 'public\animate' -Filter *.mp4 -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -notlike '*_artwork_square*' -and $_.Name -notlike '*_animated_square*' -and -not $anim.ContainsKey($_.Name) } |
    ForEach-Object { Add-Item $_.FullName 'coperta animata nefolosita' }
}

# 3. Fisiere vechi din date/ (versiuni anterioare ale datelor fiecarui artist)
$mv = [regex]::Match($t, '"v":\{([^}]*)\}')
$keep = @{}
foreach ($x in [regex]::Matches($mv.Groups[1].Value, '"([^"]+)":"([0-9a-f]+)"')) {
  $k = $x.Groups[1].Value; if ($k -eq '_piese') { $k = 'piese' }
  $keep["$k.$($x.Groups[2].Value).json"] = 1
}
if ($keep.Count -gt 10) {
  Get-ChildItem 'public\date' -Filter *.json -File -ErrorAction SilentlyContinue |
    Where-Object { -not $keep.ContainsKey($_.Name) } |
    ForEach-Object { Add-Item $_.FullName 'date vechi' }
}

# 4. Fonturi vechi .woff (site-ul foloseste .woff2, iar cardurile de share .ttf)
Get-ChildItem 'public\fonts' -Filter *.woff -File -ErrorAction SilentlyContinue | ForEach-Object { Add-Item $_.FullName 'font vechi' }

# 5. Foldere si fisiere de lucru ramase
Add-Item '_de_sters' 'folder de sters (curatenie veche)'
Add-Item '_raw' 'date brute vechi'
Get-ChildItem -File -Filter 'lada-*.json' -ErrorAction SilentlyContinue | ForEach-Object { Add-Item $_.FullName 'export vechi' }
Get-ChildItem -File -Filter 'supabase-*.sql' -ErrorAction SilentlyContinue |
  Where-Object { Test-Path (Join-Path 'sql' $_.Name) } | ForEach-Object { Add-Item $_.FullName 'copie veche (e in sql\)' }
Add-Item 'tools\traduceri\de-tradus.json' 'fisier temporar de traducere'
Add-Item 'tools\traduceri\_unde-sunt-notele.json' 'fisier temporar de traducere'
Add-Item 'tools\traduceri\en.json' 'traduceri deja puse in date'
Add-Item 'tools\scripturi\__pycache__' 'cache Python'
Get-ChildItem -Recurse -Force -File -Include 'Thumbs.db','desktop.ini' -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -notlike '*\.git\*' } | ForEach-Object { Add-Item $_.FullName 'fisier Windows' }

# 6. Scripturile vechi de curatenie (le inlocuieste acesta)
Add-Item 'tools\Curata date vechi.bat' 'script vechi, inlocuit de Curatenie.bat'
Add-Item 'tools\Curata folderul.bat' 'script vechi, inlocuit de Curatenie.bat'
Add-Item 'tools\scripturi\curata_date.ps1' 'script vechi, inlocuit de Curatenie.bat'

# 7. Ce a ramas din structura veche (dupa mutarea site-ului in public\ si a uneltelor in tools\)
Add-Item 'unelte' 'folder vechi (acum e tools\)'

if ($items.Count -eq 0) { Write-Host ''; Write-Host 'Folderul e curat, nu am ce sterge.'; exit 0 }

function Fmt($b) { if ($b -ge 1GB) { '{0:N2} GB' -f ($b / 1GB) } elseif ($b -ge 1MB) { '{0:N1} MB' -f ($b / 1MB) } else { '{0:N0} KB' -f [math]::Ceiling($b / 1KB) } }

Write-Host ''
Write-Host 'Fisiere pe care site-ul nu le mai foloseste:' -ForegroundColor Yellow
Write-Host ''
$items | Group-Object Why | Sort-Object { -($_.Group | Measure-Object Size -Sum).Sum } | ForEach-Object {
  $s = ($_.Group | Measure-Object Size -Sum).Sum
  Write-Host ('  {0,-40} {1,4} fisiere  {2,10}' -f $_.Name, $_.Count, (Fmt $s))
}
$total = ($items | Measure-Object Size -Sum).Sum
Write-Host ''
Write-Host ('  Total: {0} elemente, {1}' -f $items.Count, (Fmt $total)) -ForegroundColor Cyan
Write-Host ''
Write-Host '  Lista completa e in tools\de-sters.txt'
$items | Sort-Object Rel | ForEach-Object { '{0,10}  {1}' -f (Fmt $_.Size), $_.Rel } | Set-Content -Encoding UTF8 (Join-Path $root 'tools\de-sters.txt')
Write-Host ''
Write-Host '  Atentie: originalele copertilor animate nu se mai pot recupera dupa stergere.' -ForegroundColor DarkYellow
Write-Host '  Site-ul nu are nevoie de ele, trebuie doar daca vrei sa recomprimi o coperta.' -ForegroundColor DarkYellow
Write-Host ''
$a = Read-Host 'Sterg tot? Scrie D si apasa Enter (orice altceva = nu sterg nimic)'
if ($a -notmatch '^[dD]') { Write-Host 'Nu am sters nimic.'; exit 0 }

$ok = 0; $err = 0
foreach ($i in $items) {
  try { Remove-Item -LiteralPath $i.Path -Recurse -Force; $ok++ }
  catch { Write-Host "Nu pot sterge $($i.Rel): $($_.Exception.Message)" -ForegroundColor Red; $err++ }
}
Remove-Item -LiteralPath (Join-Path $root 'tools\de-sters.txt') -Force -ErrorAction SilentlyContinue
Write-Host ''
Write-Host ("Gata. Am sters {0} elemente ({1})." -f $ok, (Fmt $total)) -ForegroundColor Green
if ($err) { Write-Host "$err nu s-au putut sterge (poate sunt deschise in alt program)." -ForegroundColor Red }
