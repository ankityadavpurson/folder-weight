// PowerShell also ends a single-quoted string at a curly quote, so those are doubled too.
const quote = (text) => `'${text.replace(/['‘’‚‛]/g, "$&$&")}'`;

// `rd` removes links without touching what they point to. The path travels in an environment variable, so special
// characters in it are never read as commands.
const HELPER = `function Remove-Target($Path) {
  if (Test-Path -LiteralPath $Path -PathType Container) {
    $env:CLEANUP_TARGET = $Path
    cmd.exe /d /v:on /c 'rd /s /q "!CLEANUP_TARGET!"'
  } elseif (Test-Path -LiteralPath $Path) {
    Remove-Item -LiteralPath $Path -Force
  }
}`;

/** A PowerShell script that deletes the selected locations. The app itself never deletes anything. */
export function buildCleanupScript(recommendations, selected) {
  const sections = recommendations.flatMap((recommendation) => {
    const paths = recommendation.locations
      .map((location) => location.path)
      .filter((path) => selected.has(path));
    if (paths.length === 0) return [];
    const lines = paths.map((path) =>
      recommendation.contentsOnly
        ? `Get-ChildItem -LiteralPath ${quote(path)} -Force | ForEach-Object { Remove-Target $_.FullName }`
        : `Remove-Target ${quote(path)}`,
    );
    return [[`# ${recommendation.title}`, ...lines].join("\n")];
  });
  return [
    "# Permanently deletes the folders below. Check the list before you run it.",
    HELPER,
    ...sections,
    "",
  ].join("\n\n");
}
