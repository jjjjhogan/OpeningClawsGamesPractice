param(
    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
)

$ErrorActionPreference = 'Stop'

function Count-Markdown($Path) {
    if (-not (Test-Path -LiteralPath $Path)) {
        return 0
    }

    return @(Get-ChildItem -LiteralPath $Path -Filter '*.md' -File).Count
}

$bugs = Count-Markdown (Join-Path $Root 'bugs/open')
$ideas = Count-Markdown (Join-Path $Root 'ideas/inbox')
$active = Count-Markdown (Join-Path $Root 'ideas/active')
$taskPath = Join-Path $Root '.pipeline/current-task.md'

[pscustomobject]@{
    OpenBugs = $bugs
    InboxIdeas = $ideas
    ActiveIdeas = $active
    CurrentTask = if (Test-Path -LiteralPath $taskPath) { $taskPath } else { $null }
    NextAction = if ($bugs -gt 0) {
        'Fix first open bug'
    } elseif ($ideas -gt 0) {
        'Implement first inbox idea'
    } else {
        'Queue is empty'
    }
} | Format-List
