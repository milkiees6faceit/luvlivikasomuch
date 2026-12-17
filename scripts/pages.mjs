import { copyFile, cp, rm } from 'node:fs/promises'

// Pages serves main at the repository root. Only replace generated files.
await rm('game-assets', { recursive: true, force: true })
await cp('dist/game-assets', 'game-assets', { recursive: true })
await copyFile('dist/index.html', 'index.html')
