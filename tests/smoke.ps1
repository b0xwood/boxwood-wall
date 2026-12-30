$ErrorActionPreference='Stop'
$source = Split-Path $PSScriptRoot
$qa = Join-Path (Get-Location) ('wall-test-'+[guid]::NewGuid())
$null = New-Item -ItemType Directory $qa
Copy-Item "$source/scripts","$source/data" $qa -Recurse
Set-Content "$qa/data/wall.json" '{"entries":[]}' -Encoding ASCII
git init -q -b main $qa
git -C $qa config user.name Test
git -C $qa config user.email test@example.invalid
git -C $qa add data
git -C $qa commit -qm initial
git -C $qa update-ref refs/remotes/origin/main HEAD
. "$qa/scripts/wall.ps1" -Check
function Get-WallToday { [datetime]::new(2028,3,3) }
function Invoke-WallGit {
    if ($args[0] -eq 'remote') {return 'https://github.com/b0xwood/boxwood-blog.git'}
    if ($args[0] -eq 'push') {
        if ($script:fail) {throw 'offline'}
        git -C $qa update-ref refs/remotes/origin/main HEAD
        return
    }
    $out = git -C $qa @args
    if ($LASTEXITCODE) {throw "git failed $args"}
    $out
}
foreach ($i in 0..7) { $face.SelectedIndex=$i }
foreach ($i in 0..5) { $scheme.SelectedIndex=$i }
$ink.Text='red'
try {Get-WallLook;throw 'accepted invalid ink'} catch {if (!$_.Exception.Message.Contains('字色')) {throw}}
$ink.Text='#004488'
$script:fail=$false
Write-Wall (Read-Wall) '2028-03-03'
$d=Read-Wall
if ($d.entries.Count -or $d.look.ink -ne '#004488' -or $d.look.palette -ne '烟墨' -or $d.look.font -ne '隶书') {throw 'appearance'}
$script:fail=$true
foreach ($kind in 'movie','book') {
    try {Save-WallItem '2028-02-29' $kind '甲 & <a>' '短评';throw 'unexpected success'} catch {if (!$_.Exception.Message.Contains('本地已保存')) {throw}}
}
if ((Test-WallRepo) -ne 2) {throw 'queue'}
$script:fail=$false
Send-Wall
if ((Test-WallRepo) -or (Read-Wall).entries.Count -ne 2) {throw 'retry'}
if (Save-WallItem '2028-02-29' 'book' '甲 & <a>' '短评') {throw 'duplicate'}
$form.Dispose()
"PASS: presets, validation, style-only, offline queue, mock push, duplicate. Test repo: $qa"
