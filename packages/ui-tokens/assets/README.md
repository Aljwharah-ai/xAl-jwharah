# App icon source

`Rakazo.icon` is the shared editable source for macOS. Open it in Apple's
Icon Composer with Xcode 26 or newer. The orange foreground keeps its original
lighting, sits 90 points below center, and uses the system dark background.

macOS packaging compiles the source into a Tahoe asset catalog and generates the
legacy ICNS fallback.

The platform exports are:

- `apps/desktop/assets/icon-macos.png`: Icon Composer's default appearance,
  1024-pixel macOS pre-Tahoe export, including Dock margins for development launches.
- `apps/desktop/assets/icon.png`: opaque 1024-pixel square for the generic/legacy icon,
  with no rounded mask or Dock margins.

Run `pnpm --filter @rakazo/ui-tokens export:brand` to refresh browser favicons, install icons,
the marketing mark, and Windows/Linux icons.

After exporting, run `pnpm exec tsx apps/www/src/marketing/scripts/render-og.mjs` to refresh the
marketing page social cards; set `CHROME_PATH` to a headless Chrome executable when
it is not available at the script's default location.

## Alternate app icons

`app-icons/` holds the 512-pixel opaque squares people can pick as the app's icon in settings,
named by their id in `APP_ICONS` (`packages/contracts/src/clients/app-icons.ts`). The default is
the primary icon above. Run `pnpm --filter @rakazo/ui-tokens export:app-icons` after adding or
changing one: it writes the desktop Dock and taskbar files and web picker thumbnails.

## Animated vector avatars

The animated Rakazo avatar uses SVG paths and gradients in the shared
`logo-avatar-art.ts` definition. Its contour is sampled from this canonical
source's alpha silhouette. The hands and lighting are simplified vector shapes;
the original photographic skin grain is intentionally not reproduced. No raster
body is embedded or loaded by the vector renderer. The canonical icon and its
platform exports remain unchanged.
