# Pixel scenes

Pixel-art backdrops for the Claude desktop app, drawn in code, plus two Christmas color themes for the Claude Code terminal.

## Install

At the prompt of a terminal session:

```
/plugin install pixel-scenes --marketplace labkku/christmas-theme
```

From a shell:

```
claude plugin install pixel-scenes --marketplace labkku/christmas-theme
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `labkku/christmas-theme`, then Add plugin.

This plugin was called `christmas-theme` before. If you installed it under that name, uninstall it and install `pixel-scenes`.

## Desktop app: scenes

Each scene follows the app's appearance: a day version in light mode, a night version in dark mode.

- **christmas**: a snowy village with a Christmas tree and a reindeer, and falling snow.
- **lab**: a laboratory with a microscope, test tubes, shelves of reagents and a city outside the window.

Switch with the `/scene` command:

| Command | What it does |
| --- | --- |
| `/scene` | Says which scene is on |
| `/scene christmas` | The Christmas village |
| `/scene lab` | The laboratory |
| `/scene off` | Back to the app's own look |

Korean words work too: `크리스마스`, `실험실`, `끄기`. The pick is remembered for new sessions; a session that is already open keeps its scene until it restarts or runs `/scene` itself. Until you pick, the scene is `lab`.

## Terminal: color themes

Run `/theme` and pick one of the custom themes. To go back, run `/theme` again and choose any preset.

- **Christmas Night** (dark): evergreen prompt border, candy-cane red accents, gold highlights.
- **Snowy Day** (light): the same palette tuned for a light background.

## Changing the pictures

The scenes are generated. `hooks/village.js` and `hooks/lab.js` come from `tools/make-scene.mjs` and `tools/make-lab.mjs`, which paint each scene on a pixel grid in a night palette and a day palette and write one SVG for both.

```
node tools/make-lab.mjs out
```

writes `out/scene.js` and previews of each mode. Copy `scene.js` over `hooks/lab.js` and rename its export to `LAB` (`VILLAGE` for the village).

Run the tests with `claude plugin test .`.
