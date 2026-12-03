import type { HookOf, Register, ThemeSetArgs } from 'claude-code'

import { LAB } from './lab.js'
import { makeColors } from './make-colors.js'
import { VILLAGE } from './village.js'

type Pick = 'christmas' | 'lab' | 'off'
type Hex = `#${string}`
// The engine interface a hook is handed.
type Dollar = Parameters<HookOf<'session.start'>>[0]

type Look = {
  title: string
  scene: string
  svg: string
  alt: string
  definition: Parameters<typeof makeColors>[0]
  messages: Record<'light' | 'dark', { user: Hex; assistant: Hex; text: Hex }>
  border: Hex
}

const LOOKS: Record<Exclude<Pick, 'off'>, Look> = {
  christmas: {
    title: 'Christmas village',
    scene: 'village',
    svg: VILLAGE,
    alt: 'A snowy village with a Christmas tree and a reindeer',
    definition: {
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
    },
    messages: {
      light: { user: '#dfe8f6', assistant: '#ecf1fa', text: '#10172e' },
      dark: { user: '#2b3274', assistant: '#11163a', text: '#f7f4ff' },
    },
    border: '#f2b03c88',
  },
  lab: {
    title: 'Laboratory',
    scene: 'lab',
    svg: LAB,
    alt: 'A laboratory bench with a microscope, test tubes and a city outside the window',
    definition: {
      label: 'Laboratory',
      roles: { danger: '#e5484d', success: '#3fb46a', warning: '#e8a23a', pro: '#8f6ae8' },
      light: {
        roles: { accent: '#1f6fd0' },
        gray: {
          anchors: {
            'surface-0': '#e6ebf1',
            'surface-1': '#eef2f6',
            'surface-2': '#f8fafc',
            'surface-3': '#f8fafc',
            'text-primary': '#121a26',
            'text-secondary': '#3b4656',
            'text-muted': '#556173',
          },
        },
      },
      dark: {
        roles: { accent: '#34b8ff' },
        gray: {
          anchors: {
            'surface-0': '#111620',
            'surface-1': '#151b27',
            'surface-2': '#19202d',
            'surface-3': '#1a2230',
            'text-primary': '#eef3f9',
            'text-secondary': '#c8d1de',
            'text-muted': '#a3aebd',
          },
        },
      },
    },
    messages: {
      light: { user: '#dbe4ee', assistant: '#eaeff4', text: '#121a26' },
      dark: { user: '#243148', assistant: '#131924', text: '#eef3f9' },
    },
    border: '#34b8ff66',
  },
}

const STORE_KEY = 'scene'
const DEFAULT: Pick = 'lab'

// What a person may type after /scene, in English or Korean.
const WORDS: Record<string, Pick> = {
  christmas: 'christmas',
  xmas: 'christmas',
  village: 'christmas',
  크리스마스: 'christmas',
  lab: 'lab',
  laboratory: 'lab',
  실험실: 'lab',
  연구실: 'lab',
  off: 'off',
  none: 'off',
  끄기: 'off',
}

const isPick = (value: unknown): value is Pick => value === 'christmas' || value === 'lab' || value === 'off'

// The whole theme of a look, with and without the message styles an older build refuses.
function build(look: Look): { base: ThemeSetArgs; full: ThemeSetArgs; unpainted: string | undefined } {
  const { theme, problems } = makeColors(look.definition)
  const mode = (name: 'light' | 'dark') => ({
    ...theme.inputs[name],
    'bg-user-message': look.messages[name].user,
    'text-user-message': look.messages[name].text,
    'bg-assistant-message': look.messages[name].assistant,
    'text-assistant-message': look.messages[name].text,
  })
  const base: ThemeSetArgs = {
    colors: { ...theme, inputs: { light: mode('light'), dark: mode('dark') } },
    backdrop: { scene: look.scene, glass: { blur: 10, opacity: 0.72 } },
  }
  const full: ThemeSetArgs = {
    ...base,
    // Solid boxes behind the words, so they read over any part of the scene.
    style: {
      UserMessage: { color: 'text-user-message', backgroundColor: 'bg-user-message', radius: 12, borderColor: look.border, borderWidth: 1 },
      AssistantMessage: { color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', radius: 12, paddingX: 14, paddingY: 10 },
      ToolUse: { color: 'text-secondary', backgroundColor: 'surface-1', radius: 8, paddingX: 8 },
    },
  }

  return { base, full, unpainted: problems.find(line => line.startsWith("Desktop won't paint")) }
}

async function apply($: Dollar, pick: Pick): Promise<string> {
  if (pick === 'off') {
    await $.theme.clear()

    return 'Scene off: the app draws its own look.'
  }

  const look = LOOKS[pick]
  const { base, full, unpainted } = build(look)

  if (unpainted !== undefined) {
    $.ui.toast(unpainted)
  }

  let set

  try {
    set = await $.theme.set(full)
  } catch (error) {
    $.ui.log(`pixel-scenes: ${String(error)}`)
    set = await $.theme.set(base)
  }

  return set.isDrawn ? `Scene: ${look.title}.` : `Scene: ${look.title}. Nothing draws it here: ${set.reason}`
}

async function stored($: Dollar): Promise<Pick> {
  const value = await $.store.get(STORE_KEY)

  return isPick(value) ? value : DEFAULT
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'scene',
      description: 'Switch the pixel-art backdrop: /scene christmas, /scene lab or /scene off',
    })

    const pick = await stored($)

    // Off at the start leaves the app as it is, and any other mod's theme alone.
    if (pick !== 'off') {
      await apply($, pick)
    }

    return next(e)
  })

  on('command.run', { command: 'scene' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()

    if (word === '') {
      return { text: `Scene now: ${await stored($)}. Switch with /scene christmas, /scene lab or /scene off.` }
    }

    const pick = WORDS[word]

    if (pick === undefined) {
      return { text: `No scene called "${word}". Use /scene christmas, /scene lab or /scene off.` }
    }

    await $.store.set(STORE_KEY, pick)

    return { text: await apply($, pick) }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const look = Object.values(LOOKS).find(one => one.scene === e.props.scene)

    // Another mod's scene is that mod's to draw.
    if (look === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={look.svg} alt={look.alt} isInteractive />
  })
}
