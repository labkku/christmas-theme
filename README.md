# Christmas Theme

Two Christmas color themes for Claude Code:

- **Christmas Night** (dark): evergreen prompt border, candy-cane red accents, gold highlights, a red Clawd, and red/white/green/gold "rainbow" text.
- **Snowy Day** (light): the same palette tuned for a light background.

## Use
After the plugin is installed, run `/theme` and pick **Christmas Night** or **Snowy Day** from the custom themes.
To go back, run `/theme` again and choose any preset.

## Desktop app
In the desktop app the plugin draws a pixel-art backdrop by itself: a snowy village with a Christmas tree and a reindeer and falling snow. It follows the app's appearance: bright daylight in light mode, dusk with warm lights in dark mode. It is `hooks/register.tsx`; the scene is `hooks/scene.js`.
To turn it off, delete the `hooks` folder or disable the plugin.


/plugin install christmas-theme --marketplace labkku/christmas-theme
