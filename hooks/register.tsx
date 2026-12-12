import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Deep space: inky blue-violet surfaces, nebula-colored accents.
const { theme, problems } = makeColors({
  label: 'Deep space',
  only: 'dark',
  roles: { accent: '#8f7dff', danger: '#f2617a', success: '#5fd4a0', warning: '#f5b94a', pro: '#4fc3f7' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#080a18',
        'surface-1': '#0e1124',
        'surface-2': '#13172e',
        'surface-3': '#171b35',
        'text-primary': '#eef0ff',
        'text-secondary': '#c6cae8',
        'text-muted': '#a0a6cc',
      },
    },
  },
})

const BASE: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'deep-space', glass: { blur: 18, tint: '#0a0c1f', opacity: 0.55 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    UserMessage: { backgroundColor: '#1c1a3df2', borderColor: '#5b4fc4', borderWidth: 1, radius: 16, padding: 14 },
    AssistantMessage: { backgroundColor: '#0d1026eb', borderColor: '#24305e', borderWidth: 1, radius: 16, padding: 14 },
    ToolUse: { color: '#c6cae8', backgroundColor: '#0f1330f0', radius: 10, paddingX: 8 },
  },
  sound: {
    // A low, slow hum of deep space, plus soft chimes.
    ambience: {
      layers: [
        { wave: 'brown', drone: true, gain: 0.12 },
        { wave: 'sine', notes: ['A1', 'E2'], drone: true, gain: 0.05, tremolo: { hz: 0.07, depth: 0.5 } },
      ],
      reverb: 0.6,
    },
    cues: {
      done: { layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.12, gain: 0.25 }], reverb: 0.5 },
    },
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
      // An older app that doesn't take style or sound: keep the colors and the scene.
      $.ui.log(String(error))
      set = await $.theme.set(BASE)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'deep-space') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A starfield with slowly drifting nebulas" isInteractive />
  })
}
