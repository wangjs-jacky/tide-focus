# Floating Debug Entry QA

## Goal

Move OTA and version controls out of the Home page content hierarchy and keep them available as a global debug affordance.

## Interaction Matrix

| Surface | Expected behavior | Verification |
| --- | --- | --- |
| Home top area | No `preview` channel pill or info debug button is shown in page content. | Static scan for removed Home-only symbols. |
| Floating debug entry | A small 44px glass orb appears above app content and bottom tabs. | Mounted from root layout as `DebugFloatingEntry`. |
| Tap orb | Opens the version and OTA sheet. | `testID="debug-floating-entry"` and sheet `testID="debug-version-sheet"` are present. |
| Drag orb | Follows finger movement and collapses to the nearest left/right edge on release, leaving only 30px visible. | PanResponder release computes side-collapsed target and clamps vertical position. |
| Accessibility tap | Opens the same sheet as a physical tap. | `onAccessibilityTap` calls `setSheetOpen(true)`. |
| OTA sheet actions | Check update, reload update, stats/settings, APK links remain available. | Existing handlers moved intact into `DebugFloatingEntry`. |

## Commands

- `pnpm typecheck`
- `git diff --check`
- `APP_ENV=preview pnpm exec expo export --platform android`
- `pnpm ota:selfhost:preview`

## Notes

- The debug entry is intentionally not part of primary app navigation.
- It remains global so QA can open OTA/version controls from any route.
- No new backend, database, or cloud resource is introduced.
