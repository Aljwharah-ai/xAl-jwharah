# Al jwharah in the Microsoft Store

An AppX is an officially accepted [Microsoft Store package format](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msi/app-package-requirements). A Store AppX can be unsigned at submission: Microsoft [signs, hosts, and updates the approved package](https://learn.microsoft.com/en-us/windows/apps/dev-tools/winapp-cli/guides/electron-packaging). You do not need to buy an Authenticode certificate for this route. The existing NSIS installer stays separate.

## Test packaging before opening an account

Run **Aj Windows Store package** from this repository's `main` with its default
`dry-run` mode. It uses a fictitious identity, builds an unsigned AppX on
Windows x64, checks the manifest and payload, and keeps a manifest, source
commit and checksum. It does not upload the dry-run package, install it on
users' devices, or submit anything to the Store. Confirm availability of
Windows Actions minutes before scheduling the job.

## Prepare the actual Store package

The account owner should check eligibility and open the
[Microsoft Partner Center developer account](https://learn.microsoft.com/en-us/windows/apps/publish/partner-center/partner-center-developer-account?pivots=store-installer-msix)
using Microsoft's official, no-registration-fee onboarding, verify its
identity and reserve the app name. Use a company account only for a registered
entity; the public publisher identity is determined by Microsoft. Do not
put credentials, identification documents or signing keys in the repository.

Copy the exact **Package/Identity/Name**, **Package/Identity/Publisher** and
**Package/Properties/PublisherDisplayName** values from the reserved app's
product identity to GitHub repository variables `AJ_STORE_IDENTITY`,
`AJ_STORE_PUBLISHER` and `AJ_STORE_PUBLISHER_DISPLAY_NAME`. These are public
package metadata, not credentials. Run the workflow as `store-candidate`.
It retains an unsigned `Al-jwharah-Store-x64.appx`, its manifest and hash;
CI does not contact Partner Center. Do not offer this unsigned package on the
website as an end-user download.

Microsoft requires each update to have a greater package version. Change the
desktop version in `apps/desktop/package.json` for the next candidate. Retain
the reserved package identity and the application ID. The fourth package
version component is reserved for the Store (`0` in our build).

## Before submission

- Make sure the real Aj sign-in and chat are available over HTTPS. Electron's
  default host is `https://aljwharah.ai`; validate dry/offline startup,
  authorized sign-in, browser-to-app OAuth loopback where applicable,
  sending a real chat and reopening the app. Test cold/warm app activation by
  the registered `rakazo://` protocol. It is inherited and can conflict with
  another app registering the same scheme; do not change it in isolation
  because the server/mobile callbacks also use it.
- On a disposable Windows x64 device, use a separate locally signed QA build
  matching its development identity, or a Microsoft-signed package from an
  approved test flight. Do not install a self-signed certificate on customer
  devices. Verify launch from Start, packaging and install/uninstall with
  the Windows App Certification Kit, and first Store-version update. The
  Electron updater is not used for this package.
- Prepare an accurate listing, a public privacy policy, support contact,
  screenshots and a dedicated least-privilege certification test account.
  Send test-account details only in Partner Center's private Notes for
  certification, not in Git or chat. The full-trust desktop capability is
  needed for the Electron process and its packaged native integration;
  explain it to Microsoft. See [Microsoft certification guidance](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/app-certification-process).
- After certification and publication, confirm the Microsoft Store listing and
  install on Windows using that listing. Then configure the site's
  `VITE_AJ_WINDOWS_DOWNLOAD_URL` with the verified HTTPS Store product link.
  Until then keep the download hidden. Store signing does not pay for Aj's
  backend hosting or model usage.
