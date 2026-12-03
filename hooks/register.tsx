import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// A pixel-art Christmas village: snowy daylight in light mode, dusk with warm lights in dark mode.
const { theme, problems } = makeColors({
  label: 'Christmas Village',
  roles: { danger: '#f04858', success: '#4cc27a', warning: '#ff9a3c', pro: '#c58cf0' },
  light: {
    roles: { accent: '#c8323c' },
    gray: {
      anchors: {
        'surface-0': '#e9f0fa',
        'surface-1': '#f1f6fd',
        'surface-2': '#fafcff',
        'surface-3': '#fafcff',
        'text-primary': '#10172e',
        'text-secondary': '#3f4a6b',
        'text-muted': '#56618a',
      },
    },
    git: { added: '#2d8a4e', removed: '#c8323c' },
  },
  dark: {
    roles: { accent: '#f2b03c' },
    gray: {
      anchors: {
        'surface-0': '#11163a',
        'surface-1': '#141a42',
        'surface-2': '#171e4a',
        'surface-3': '#18204d',
        'text-primary': '#f7f4ff',
        'text-secondary': '#d3d6f2',
        'text-muted': '#b0b5dc',
      },
    },
    git: { added: '#4cc27a', removed: '#f04858', merged: '#c58cf0' },
  },
})

// Message colors for each mode, which makeColors doesn't take.
const colors: ThemeSetArgs['colors'] = {
  ...theme,
  inputs: {
    light: {
      ...theme.inputs.light,
      'bg-user-message': '#dfe8f6',
      'text-user-message': '#10172e',
      'bg-assistant-message': '#ecf1fa',
      'text-assistant-message': '#10172e',
    },
    dark: {
      ...theme.inputs.dark,
      'bg-user-message': '#2b3274',
      'text-user-message': '#f7f4ff',
      'bg-assistant-message': '#11163a',
      'text-assistant-message': '#f7f4ff',
    },
  },
}

const BASE: ThemeSetArgs = {
  colors,
  backdrop: { scene: 'village', glass: { blur: 10, opacity: 0.72 } },
}

// Solid boxes behind the words, so they read over the snow as well as the sky.
const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    UserMessage: { color: 'text-user-message', backgroundColor: 'bg-user-message', radius: 12, borderColor: '#f2b03c88', borderWidth: 1 },
    AssistantMessage: { color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', radius: 12, paddingX: 14, paddingY: 10 },
    ToolUse: { color: 'text-secondary', backgroundColor: 'surface-1', radius: 8, paddingX: 8 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set

    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      $.ui.log(`christmas-theme: ${String(error)}`)
      set = await $.theme.set(BASE)
    }

    if (!set.isDrawn) {
      $.ui.log(`christmas-theme: ${set.reason}`)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A snowy village with a Christmas tree and a reindeer" isInteractive />
  })
}
