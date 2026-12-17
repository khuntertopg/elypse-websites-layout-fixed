# Prepare metadata for editorial review in an independent folder.
$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot '../Bidal-Toiture'
$dest = Join-Path $PSScriptRoot 'revision'
if (Test-Path $dest) { throw "Le dossier revision existe deja. Conservez vos modifications avant de relancer." }
Copy-Item -LiteralPath $source -Destination $dest -Recurse
[xml]$map = Get-Content (Join-Path $PSScriptRoot 'sitemap.xml') -Raw
foreach ($url in $map.urlset.url.loc) {
  $page = ([uri]$url).AbsolutePath.TrimStart('/')
  if (!$page) { $page = 'index.html' }
  $path = Join-Path $dest $page
  $html = [IO.File]::ReadAllText($path)
  $photo = if ($html.Contains('assets/atelier-1536.jpg') -and $page -ne 'index.html') {'atelier'} else {'toit'}
  $meta = @"
<link rel="canonical" href="$url">
<meta property="og:url" content="$url">
<meta property="og:image" content="https://www.bidal-toiture.com/assets/$photo-1536.jpg">
<meta property="og:image:width" content="1536">
<meta property="og:image:height" content="1024">
<meta property="og:site_name" content="Bidal Toiture">
"@
  [IO.File]::WriteAllText($path,$html.Replace('</head>',"$meta</head>"))
}
Copy-Item (Join-Path $PSScriptRoot 'sitemap.xml') $dest
Copy-Item (Join-Path $PSScriptRoot 'robots.txt') $dest -Force
# Review remains noindex until the owner approves publication.