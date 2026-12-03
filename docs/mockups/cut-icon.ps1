# Cut the white page away from an AI-made sticker PNG, trim it, and save a square PNG of a given size.
# Usage: cut-icon.ps1 <in.png> <out.png> <size> [-Wide]
# -Wide keeps the trimmed shape (for tape strips and dividers); <size> is then the width.
param([string]$In, [string]$Out, [int]$Size, [switch]$Wide)
Add-Type -AssemblyName System.Drawing

$src = [System.Drawing.Bitmap]::FromFile($In)
# Work at 512 px: fast enough for a flood fill, still well above the final size.
$W = 512
$bmp = New-Object System.Drawing.Bitmap $W, $W, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = 'HighQualityBicubic'
$g.DrawImage($src, 0, 0, $W, $W)
$g.Dispose(); $src.Dispose()

$rect = New-Object System.Drawing.Rectangle 0, 0, $W, $W
$data = $bmp.LockBits($rect, 'ReadWrite', ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb))
$px = New-Object byte[] ($W * $W * 4)
[System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $px, 0, $px.Length)

# Flood fill from the border through near-white, grey (Meshy's page and its specks) or transparent pixels;
# the coloured outline and teal shadow stop it.
function Test-Bg([int]$i) {
  $b = $px[$i]; $gg = $px[$i + 1]; $r = $px[$i + 2]; $a = $px[$i + 3]
  $spread = [math]::Max([math]::Max($r, $gg), $b) - [math]::Min([math]::Min($r, $gg), $b)
  return ($a -lt 40) -or (($r -gt 225) -and ($gg -gt 225) -and ($b -gt 225)) -or ($spread -lt 18)
}
$seen = New-Object bool[] ($W * $W)
$stack = New-Object System.Collections.Generic.Stack[int]
for ($k = 0; $k -lt $W; $k++) { $stack.Push($k); $stack.Push(($W - 1) * $W + $k); $stack.Push($k * $W); $stack.Push($k * $W + $W - 1) }
while ($stack.Count) {
  $p = $stack.Pop()
  if ($seen[$p]) { continue }
  $seen[$p] = $true
  if (-not (Test-Bg ($p * 4))) { continue }
  $px[$p * 4 + 3] = 0
  $x = $p % $W; $y = [math]::Floor($p / $W)
  if ($x -gt 0) { $stack.Push($p - 1) }; if ($x -lt $W - 1) { $stack.Push($p + 1) }
  if ($y -gt 0) { $stack.Push($p - $W) }; if ($y -lt $W - 1) { $stack.Push($p + $W) }
}
# Soften the cut: background-touching light pixels left at the edge become half see-through.
for ($p = 0; $p -lt $W * $W; $p++) {
  if ($px[$p * 4 + 3] -eq 0) { continue }
  $x = $p % $W; $y = [math]::Floor($p / $W)
  $edge = ($x -gt 0 -and $px[($p - 1) * 4 + 3] -eq 0) -or ($x -lt $W - 1 -and $px[($p + 1) * 4 + 3] -eq 0) -or
          ($y -gt 0 -and $px[($p - $W) * 4 + 3] -eq 0) -or ($y -lt $W - 1 -and $px[($p + $W) * 4 + 3] -eq 0)
  if ($edge -and ($px[$p * 4] + $px[$p * 4 + 1] + $px[$p * 4 + 2]) -gt 600) { $px[$p * 4 + 3] = 110 }
}
[System.Runtime.InteropServices.Marshal]::Copy($px, 0, $data.Scan0, $px.Length)
$bmp.UnlockBits($data)

# Trim to the visible bounding box, keep it square, small padding.
$minX = $W; $minY = $W; $maxX = 0; $maxY = 0
for ($p = 0; $p -lt $W * $W; $p++) {
  if ($px[$p * 4 + 3] -gt 0) { $x = $p % $W; $y = [math]::Floor($p / $W)
    if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }; if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y } }
}
$side = [math]::Max($maxX - $minX, $maxY - $minY) + 1
$pad = [math]::Ceiling($side * 0.04)
$box = $side + 2 * $pad; $boxH = $box
if ($Wide) { $pad = [math]::Ceiling($side * 0.01); $box = $maxX - $minX + 1 + 2 * $pad; $boxH = $maxY - $minY + 1 + 2 * $pad }
$cx = ($minX + $maxX) / 2; $cy = ($minY + $maxY) / 2
$H = if ($Wide) { [int][math]::Max(1, [math]::Round($Size * $boxH / $box)) } else { $Size }

$dst = New-Object System.Drawing.Bitmap $Size, $H, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($dst)
$g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.SmoothingMode = 'HighQuality'
$g.Clear([System.Drawing.Color]::Transparent)
$srcRect = New-Object System.Drawing.RectangleF ([float]($cx - $box / 2)), ([float]($cy - $boxH / 2)), ([float]$box), ([float]$boxH)
$dstRect = New-Object System.Drawing.RectangleF 0, 0, $Size, $H
$g.DrawImage($bmp, $dstRect, $srcRect, 'Pixel')
$g.Dispose(); $bmp.Dispose()
$dst.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$dst.Dispose()
