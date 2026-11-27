# Al jwharah for Windows x64

The Windows desktop app connects by default to `https://aljwharah.ai`, and uses the
same sign-in, chat and agents as the deployed web app. Installing the client does
not start a hosted service or give it a model.

## Build for Windows

In GitHub Actions, run **Aj Windows installer** from `main` of
`Aljwharah-ai/xAl-jwharah`. The workflow builds from that exact commit, checks the
installer, installs it silently on a Windows runner and verifies the installed
x64 app and its native dependency. It does not create a tag, publish a release
or change the web download link.

- **unsigned-qa:** produces `Al-jwharah-UNSIGNED-QA-x64.exe` for maintainer testing
  only. The workflow uploads the checksum and source commit, not the unsigned installer.
- **signed:** produces `Al-jwharah-Setup-x64.exe` only if the installer and installed
  client have valid timestamped Authenticode signatures matching the configured publisher.

The signed build needs an Azure Artifact Signing account and certificate profile.
Configure the GitHub `desktop-release` environment with the correct tenant and
client ID under `DESKTOP_WIN_AZURE_TENANT_ID` and `DESKTOP_WIN_AZURE_CLIENT_ID`.
Configure environment variables `DESKTOP_WIN_SIGNING_ENDPOINT`,
`DESKTOP_WIN_SIGNING_ACCOUNT`, `DESKTOP_WIN_SIGNING_PROFILE`, and
`DESKTOP_WIN_PUBLISHER`. The Azure identity must trust GitHub's OIDC claims for
this repository/environment and have signing permission for that profile.
There is no password or signing key in the source. The maintainer must
verify [Microsoft's identity-validation eligibility](https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart)
and any cost before provisioning the signing service.

### Use a code-signing certificate without Azure

On a controlled Windows x64 workstation, you can use an eligible Authenticode
code-signing certificate that is installed in the current user's Windows
certificate store, with signing access already configured. After a frozen
dependency install, database client generation, web build and desktop build,
set `SIGNING_CERT_THUMBPRINT` to the certificate's 40 hexadecimal digits and
`SIGNING_PUBLISHER` to its publisher name. Then run:

```powershell
node apps/desktop/scripts/package-aj-windows.mjs signed-certstore
```

This is a local packaging command, not a CI run or a distribution action.
Check Authenticode status, publisher, and timestamp on both the installer and
the installed executable, and reproduce the Windows install and app smoke tests
before releasing anything. Keep any signing key or hardware-token credentials
out of Git and chat.

## Before publishing a download

Confirm the signed build succeeds, then smoke-test first launch against the
production site, sign in through an authorized test account, send a real chat
message, and confirm the agent replies. Compare the installer's SHA-256 against
the build's `SHA256SUMS` and retain `SOURCE-COMMIT`. Only then publish the signed
asset and checksum to a controlled download host and configure the website to
point directly at the signed installer. Actions artifacts are accessible to
signed-in users with repository read access and expire; they are not stable
public download URLs. This channel is intentionally a
manual download; the installer does not bundle an update feed.
