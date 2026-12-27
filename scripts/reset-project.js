#!/usr/bin/env node
'use strict'

/**
 * Reset the Sparkify UI to a blank, themed app.
 *
 * Kept on purpose:
 *   - src/theme/**        the Tamagui config, palettes and theme provider
 *   - package.json, app.json, assets, index.ts
 *
 * Everything else that makes up the showcase UI is moved into example/ (or
 * deleted with --delete), and a minimal App.tsx is written in its place.
 *
 * Usage:
 *   node scripts/reset-project.js            # interactive
 *   node scripts/reset-project.js --yes      # keep old UI in example/
 *   node scripts/reset-project.js -y --delete
 *   node scripts/reset-project.js --theme dark
 */

const fs = require('node:fs')
const path = require('node:path')
const readline = require('node:readline')

const root = path.resolve(__dirname, '..')
const args = process.argv.slice(2)
const assumeYes = args.includes('--yes') || args.includes('-y')
const deleteInstead = args.includes('--delete')
const themeFlagIndex = args.indexOf('--theme')
const requestedTheme = themeFlagIndex >= 0 ? args[themeFlagIndex + 1] : undefined
const wantsHelp = args.includes('--help') || args.includes('-h')

if (wantsHelp) {
  console.log(`
Sparkify · reset project

Usage:
  node scripts/reset-project.js [options]

Options:
  --yes, -y         Skip all prompts, move old UI to example/
  --delete          Delete old UI instead of moving it
  --theme <name>    Set the default theme after reset (light|dark|forest|mocha)
  --help, -h        Show this help

Kept on purpose:
  - src/theme/**        the Tamagui config, palettes and theme provider
  - package.json, app.json, assets, index.ts

Everything else that makes up the showcase UI is moved into example/ (or
deleted with --delete), and a minimal App.tsx is written in its place.

The chosen light/dark theme is preserved because src/theme/config.ts exports
a \`defaultTheme\` constant that the script reads and writes.
`)
  process.exit(0)
}

const UI_TARGETS = ['App.tsx', 'src/components', 'src/data', 'src/screens', 'src/app']
const THEME_DIR = path.join(root, 'src', 'theme')
const THEME_CONFIG = path.join(THEME_DIR, 'config.ts')

const APP_TEMPLATE = `import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text, View } from 'tamagui'

import { AppThemeProvider, useAppTheme } from './src/theme/ThemeContext'

function BlankScreen() {
  const { isDark, name } = useAppTheme()
  const insets = useSafeAreaInsets()

  return (
    <View
      alignItems="flex-start"
      backgroundColor="background"
      flex={1}
      justifyContent="center"
      paddingBottom={insets.bottom + 24}
      paddingHorizontal={24}
      paddingTop={insets.top + 24}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <Text
        color="muted"
        fontSize={11}
        fontWeight="700"
        letterSpacing={1.6}
        textTransform="uppercase"
      >
        Sparkify
      </Text>

      <Text color="ink" fontSize={30} fontWeight="800" letterSpacing={-0.8} marginTop={10}>
        Fresh start.
      </Text>

      <Text color="muted" fontSize={13} marginTop={8}>
        The {name} theme is still applied. Build your next screen in App.tsx.
      </Text>
    </View>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <BlankScreen />
      </AppThemeProvider>
    </SafeAreaProvider>
  )
}
`

function exists(target) {
  return fs.existsSync(target)
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close()
      resolve(answer.trim().toLowerCase())
    })
  })
}

function isYes(answer) {
  return answer === '' || answer === 'y' || answer === 'yes'
}

async function confirm(question, defaultYes) {
  if (assumeYes) return true
  if (!process.stdin.isTTY) {
    console.error('\nThis script needs a terminal. Re-run with --yes to continue non-interactively.\n')
    return false
  }
  const answer = await ask(`${question} ${defaultYes ? '(Y/n)' : '(y/N)'} `)
  if (answer === '') return defaultYes
  return isYes(answer)
}

function readConfigSource() {
  return fs.readFileSync(THEME_CONFIG, 'utf8')
}

function readThemeNames(source) {
  const block = source.match(/export const palettes = \{([\s\S]*?)\n\} as const/)?.[1] ?? ''
  const names = [...block.matchAll(/^ {2}(\w+): \{/gm)].map((match) => match[1])
  return names.length ? names : ['light', 'dark', 'forest', 'mocha']
}

function readDefaultTheme(source) {
  return source.match(/export const defaultTheme: ThemeName = '([^']+)'/)?.[1]
}

function writeDefaultTheme(theme) {
  const source = readConfigSource()
  const pattern = /(export const defaultTheme: ThemeName = ')[^']+(')/
  if (!pattern.test(source)) {
    throw new Error('Could not find `export const defaultTheme` in src/theme/config.ts')
  }
  fs.writeFileSync(THEME_CONFIG, source.replace(pattern, `$1${theme}$2`), 'utf8')
}

function uniqueExampleDir() {
  const base = path.join(root, 'example')
  if (!exists(base)) return base
  return path.join(root, `example-${Date.now()}`)
}

function moveTarget(target, destinationRoot) {
  const source = path.join(root, target)
  if (!exists(source)) return false

  const destination = path.join(destinationRoot, target)
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.renameSync(source, destination)
  return true
}

function deleteTarget(target) {
  const source = path.join(root, target)
  if (!exists(source)) return false
  fs.rmSync(source, { recursive: true, force: true })
  return true
}

async function main() {
  if (!exists(path.join(root, 'package.json'))) {
    console.error(`No package.json found at ${root}. Run this script from the project.`)
    process.exit(1)
  }

  if (!exists(THEME_CONFIG) || !exists(path.join(THEME_DIR, 'ThemeContext.tsx'))) {
    console.error('src/theme is missing, so there is no theme to keep. Aborting.')
    process.exit(1)
  }

  const configSource = readConfigSource()
  const themeNames = readThemeNames(configSource)
  const currentTheme = readDefaultTheme(configSource)

  if (requestedTheme && !themeNames.includes(requestedTheme)) {
    console.error(
      `Unknown theme "${requestedTheme}". Available themes: ${themeNames.join(', ')}`,
    )
    process.exit(1)
  }

  console.log('\nSparkify · reset project\n')
  console.log('Kept:    src/theme/** (palettes, config, provider)')
  console.log(`Themes:  ${themeNames.join(', ')}`)
  console.log(`Default: ${requestedTheme ?? currentTheme ?? 'unknown'}`)
  console.log(
    `Reset:   ${UI_TARGETS.join(', ')} ${deleteInstead ? '(deleted)' : '(moved to example/)'}\n`,
  )

  const proceed = await confirm('Reset the UI to a blank themed app?', false)
  if (!proceed) {
    console.log('Cancelled. Nothing changed.')
    return
  }

  let keepExample = !deleteInstead
  if (!deleteInstead && !assumeYes) {
    keepExample = await confirm('Move the old UI into example/ instead of deleting it?', true)
  }

  const moved = []
  const deleted = []

  if (keepExample) {
    const exampleDir = uniqueExampleDir()
    for (const target of UI_TARGETS) {
      if (moveTarget(target, exampleDir)) moved.push(target)
    }

    if (moved.length) {
      fs.writeFileSync(
        path.join(exampleDir, 'README.md'),
        [
          '# Previous UI',
          '',
          'Moved here by `scripts/reset-project.js`.',
          '',
          'To restore it:',
          '',
          '```bash',
          ...moved.map((target) => `mv example/${target} ${target}`),
          '```',
          '',
          'The theme system stayed in `src/theme/` and was not moved.',
          '',
        ].join('\n'),
        'utf8',
      )
      console.log(`\nMoved ${moved.length} item(s) to ${path.relative(root, exampleDir)}/`)
    }
  } else {
    for (const target of UI_TARGETS) {
      if (deleteTarget(target)) deleted.push(target)
    }
    if (deleted.length) console.log(`\nDeleted ${deleted.length} item(s).`)
  }

  fs.writeFileSync(path.join(root, 'App.tsx'), APP_TEMPLATE, 'utf8')
  console.log('Wrote a fresh App.tsx')

  if (requestedTheme) {
    writeDefaultTheme(requestedTheme)
    console.log(`Default theme set to "${requestedTheme}" in src/theme/config.ts`)
  } else {
    console.log(`Default theme kept: "${currentTheme ?? 'unknown'}"`)
  }

  console.log('\nDone. Start the app with:')
  console.log('  npx expo start -c\n')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
