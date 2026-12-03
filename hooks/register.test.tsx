import { expect, test } from 'claude-code/testing'

test('/scene christmas remembers the pick and sets the village look', async ($, on) => {
  const scenes: string[] = []
  const saved: unknown[] = []

  // Each hook here stands for the engine.
  on('command.register', () => ({ value: { command: 'scene' } }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', (_, e) => {
    saved.push(e.value)

    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    scenes.push(e.backdrop !== undefined && 'scene' in e.backdrop ? String(e.backdrop.scene) : 'none')

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  // Nothing stored yet: the default scene.
  expect(scenes).toEqual(['lab'])

  const ran = await $.command.run({
    command: 'scene',
    args: '크리스마스',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })

  expect(ran.text).toBe('Scene: Christmas village.')
  expect(saved).toEqual(['christmas'])
  expect(scenes).toEqual(['lab', 'village'])
})

test('a stored pick is the scene a new session starts with', async ($, on) => {
  const scenes: string[] = []

  on('command.register', () => ({ value: { command: 'scene' } }))
  on('store.get', () => ({ value: 'christmas' }))
  on('theme.set', (_, e) => {
    scenes.push(e.backdrop !== undefined && 'scene' in e.backdrop ? String(e.backdrop.scene) : 'none')

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(scenes).toEqual(['village'])
})

test('each scene draws its own picture and leaves others alone', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  for (const [scene, alt] of [
    ['village', /village/],
    ['lab', /laboratory/],
  ] as const) {
    const ui = await $.ui.mount({ plugin: 'pixel-scenes', component: 'Backdrop', props: { scene, plugin: 'pixel-scenes', glass: false }, surface: 'desktop' })

    expect((await ui.find({ type: 'Svg' }))?.props?.alt).toMatch(alt)
    await ui.unmount()
  }

  const other = await $.ui.mount({ plugin: 'pixel-scenes', component: 'Backdrop', props: { scene: 'lagoon', plugin: 'other', glass: false }, surface: 'desktop' })

  expect((await other.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await other.unmount()
})
