param(
    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path,
    [switch]$Force
)

$ErrorActionPreference = 'Stop'

function Get-FirstMarkdown($Path) {
    if (-not (Test-Path -LiteralPath $Path)) {
        return $null
    }

    return Get-ChildItem -LiteralPath $Path -Filter '*.md' -File |
        Sort-Object Name |
        Select-Object -First 1
}

function Read-Text($Path) {
    return Get-Content -Raw -LiteralPath $Path
}

function Get-RelativePathCompat($BasePath, $TargetPath) {
    $baseFull = (Resolve-Path -LiteralPath $BasePath).Path
    $targetFull = (Resolve-Path -LiteralPath $TargetPath).Path

    if (-not $baseFull.EndsWith([System.IO.Path]::DirectorySeparatorChar)) {
        $baseFull += [System.IO.Path]::DirectorySeparatorChar
    }

    $baseUri = [System.Uri]::new($baseFull)
    $targetUri = [System.Uri]::new($targetFull)
    $relativeUri = $baseUri.MakeRelativeUri($targetUri)
    return [System.Uri]::UnescapeDataString($relativeUri.ToString()).Replace('/', [System.IO.Path]::DirectorySeparatorChar)
}

$pipelineDir = Join-Path $Root '.pipeline'
$taskPath = Join-Path $pipelineDir 'current-task.md'

if ((Test-Path -LiteralPath $taskPath) -and -not $Force) {
    throw "A current task already exists at $taskPath. Use -Force to overwrite it."
}

$bug = Get-FirstMarkdown (Join-Path $Root 'bugs/open')
$kind = 'idea'
$item = $null

if ($bug) {
    $kind = 'bug'
    $item = $bug
} else {
    $item = Get-FirstMarkdown (Join-Path $Root 'ideas/inbox')
}

if (-not $item) {
    throw 'No open bugs or inbox ideas found.'
}

New-Item -ItemType Directory -Force -Path $pipelineDir | Out-Null

$relativeItem = Get-RelativePathCompat $Root $item.FullName
$slug = [System.IO.Path]::GetFileNameWithoutExtension($item.Name)
$branchPrefix = if ($kind -eq 'bug') { 'fix' } else { 'feature' }
$branchName = "$branchPrefix/$slug"

$task = @(
    '# Current Pipeline Task'
    ''
    "Generated: $(Get-Date -Format o)"
    "Kind: $kind"
    "Slug: $slug"
    "Source: $relativeItem"
    "Branch: $branchName"
    ''
    '## Agent Instructions'
    ''
    (Read-Text (Join-Path $Root 'prompts/developer-agent.md'))
    ''
    '## Development Rules'
    ''
    (Read-Text (Join-Path $Root 'docs/development-rules.md'))
    ''
    '## Integration Contract'
    ''
    (Read-Text (Join-Path $Root 'docs/integration-contract.md'))
    ''
    '## Selected Work Item'
    ''
    (Read-Text $item.FullName)
) -join "`n"

Set-Content -LiteralPath $taskPath -Value $task -Encoding UTF8

[pscustomobject]@{
    Kind = $kind
    Slug = $slug
    Source = $relativeItem
    Branch = $branchName
    Task = $taskPath
} | Format-List
