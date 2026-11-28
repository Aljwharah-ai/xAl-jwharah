# Al jwharah mobile builds

The iOS bundle identifier and Android package are both `ai.aljwharah.app`.
An Actions check, an EAS build, and a published store listing are different
milestones. The workflows build and verify candidates by default; they do not
publish to a store, create a GitHub release, or send a production OTA update.

## Configure Aj's own Expo project

1. Under your Expo account or organization, create or select the project whose
   slug is `al-jwharah`. Keep `apps/mobile/app.json` free of account/project
   identifiers and do not link these workflows to another project's credentials.
2. In GitHub Actions variables for `Aljwharah-ai/xAl-jwharah`, set
   `AJ_EXPO_OWNER` to the Expo account slug without `@` and
   `AJ_EXPO_PROJECT_ID` to the lowercase EAS project UUID. In Actions secrets
   set `AJ_EXPO_TOKEN` to a token with the needed access to that project.
   The first network check confirms both the project UUID and its qualified name.
3. In that project's EAS production environment set `RAKAZO_EXPO_OWNER` and
   `RAKAZO_EXPO_PROJECT_ID` to the same values. These legacy variable names are
   the existing interface for `app.config.ts`, not an account or project name.
   Set `EXPO_PUBLIC_API_URL` to the verified Aj HTTPS API. Use non-secret
   visibility for these three values so Expo can resolve configuration both in
   CI and in the native build worker. Do not set `RAKAZO_IOS_BUNDLE_ID` to a
   different application ID for this project's release environments.
4. Set up Aj's own iOS signing and Android upload key in EAS in advance.
   Automated builds freeze credentials rather than creating or rotating them.
   Apple team and submission credentials belong in private configuration, not
   in the repository. For Android push, register `ai.aljwharah.app` in Aj's
   Firebase project, add `GOOGLE_SERVICES_JSON` as a secret production file
   variable in EAS, and configure the Firebase Cloud Messaging v1 service
   account in EAS credentials.
5. Verify with the build-only workflow and then on physical devices: sign-in,
   account deletion, chat, push, deep links, privacy disclosures, and any
   review account. Simulator and emulator testing does not require production
   credentials and continues to use the existing workflows.

## Build candidates from main

| Workflow | Build without publishing |
| --- | --- |
| `release-mobile` | iOS production build plus the Android APK and App Bundle workflows |
| `release-android-apk` | Android APK signed by Aj's EAS-managed key |
| `release-google-play` | Android App Bundle and native optimization check |

These runs verify the finished build's Expo owner, project, profile, platform,
and application ID before treating it as a candidate. Review the candidate in
Aj's EAS dashboard. No public download exists unless a separate authorized
publishing action completes.

## Future publishing controls

Leave these Actions variables unset until the owner approves the corresponding
release. No variable by itself submits a store build or publishes an APK.

- App Store and Google Play: set `AJ_MOBILE_STORE_PUBLISH_ENABLED=true` and
  explicitly check the submit option when dispatching the applicable workflow.
  Apple additionally needs release notes and GitHub secrets `AJ_ASC_APP_ID`,
  `AJ_ASC_KEY_ID`, `AJ_ASC_ISSUER_ID`, and `AJ_ASC_PRIVATE_KEY`, plus App Store
  credentials configured for Aj in EAS. Configure the Aj Play Console service
  account in EAS for Google Play submissions. Stores independently review
  and approve releases; a successful upload is not publication. For an Apple
  review retry, `ios_build_id` must be a matching, finished Aj production build
  already uploaded to App Store Connect.
- GitHub APK: set `AJ_MOBILE_APK_PUBLISH_ENABLED=true` and check `publish_apk`
  when manually dispatching `release-android-apk`. A successful publication
  creates or updates the `android` release with `Al-jwharah-android.apk`; it
  never becomes the desktop updater's latest release. Google Play uses its
  own app signing key, so switch from a sideloaded APK only after considering
  the signature difference and backing up data.
- Production OTA: set `AJ_MOBILE_OTA_PUBLISH_ENABLED=true` only once an Aj
  production binary is live and OTA is approved. CI verifies Aj's Expo project
  before querying prior releases. It skips unverified history and native or
  dependency changes. Increment `expo.version` and build new binaries for
  native configuration, permission, plugin, or dependency changes.
