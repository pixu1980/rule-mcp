# CI and release workflow

## CI/CD with GitHub Actions

You cannot cross-build everything locally: DMG notarization needs macOS, signed Windows installers need Windows tooling. The realistic path is a GitHub Actions matrix.

### Complete release.yml

```yaml
name: Release
on:
  push:
    tags: ["v*"]

jobs:
  release:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [macos-latest, windows-latest, ubuntu-latest]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - name: Build, sign, and publish
        run: npx electron-builder --publish always
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          # macOS signing + notarization (read on macos-latest only)
          CSC_LINK: ${{ secrets.MAC_CSC_LINK }}
          CSC_KEY_PASSWORD: ${{ secrets.MAC_CSC_KEY_PASSWORD }}
          APPLE_ID: ${{ secrets.APPLE_ID }}
          APPLE_APP_SPECIFIC_PASSWORD: ${{ secrets.APPLE_APP_PASSWORD }}
          APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
          # Windows: Azure Artifact Signing (read on windows-latest)
          AZURE_TENANT_ID: ${{ secrets.AZURE_TENANT_ID }}
          AZURE_CLIENT_ID: ${{ secrets.AZURE_CLIENT_ID }}
          AZURE_CLIENT_SECRET: ${{ secrets.AZURE_CLIENT_SECRET }}
```

### How It Works

- Each runner builds only its own platform's targets
- electron-builder signs using whichever credentials are present in that runner's environment
- `--publish always` uploads every artifact + `latest*.yml` update metadata to a single GitHub Release
- **Store every secret in repository or environment secrets - never in the workflow file**
- Because Azure Artifact Signing works with plain environment variables, the Windows job needs no USB token and no self-hosted runner

### Secrets to Configure in GitHub

| Secret                 | Platform | Purpose                                |
| ---------------------- | -------- | -------------------------------------- |
| `GH_TOKEN`             | All      | GitHub Releases upload (auto-provided) |
| `MAC_CSC_LINK`         | macOS    | Base64-encoded .p12 certificate        |
| `MAC_CSC_KEY_PASSWORD` | macOS    | Certificate password                   |
| `APPLE_ID`             | macOS    | Apple ID for notarization              |
| `APPLE_APP_PASSWORD`   | macOS    | App-specific password for notarization |
| `APPLE_TEAM_ID`        | macOS    | Apple Developer Team ID                |
| `AZURE_TENANT_ID`      | Windows  | Azure Artifact Signing                 |
| `AZURE_CLIENT_ID`      | Windows  | Azure Artifact Signing                 |
| `AZURE_CLIENT_SECRET`  | Windows  | Azure Artifact Signing                 |
