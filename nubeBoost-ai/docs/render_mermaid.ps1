# Render Mermaid diagrams to SVG using mermaid-cli
param(
  [string]$input = "docs/assets/architecture.mmd",
  [string]$output = "docs/assets/architecture.svg"
)

Write-Host "Rendering $input -> $output"
npx --yes @mermaid-js/mermaid-cli -i $input -o $output --quiet
if ($LASTEXITCODE -ne 0) { Write-Error "mermaid-cli failed"; exit $LASTEXITCODE }
Write-Host "Done"
