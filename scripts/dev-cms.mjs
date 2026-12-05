import { execFile, spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const branch = 'feature/cms'
const remoteBranch = `refs/remotes/origin/${branch}`
const contentPaths = ['src/content/blog/', 'public/blog/']
const controller = new AbortController()
const run = promisify(execFile)
const git = async (args) => {
  const { stdout } = await run('git', args, {
    signal: controller.signal,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  })
  return stdout.trim()
}

const currentBranch = () => git(['branch', '--show-current'])
if (await currentBranch() !== branch) {
  console.error(`[cms] Run npm run dev:cms from the ${branch} branch.`)
  process.exit(1)
}

const astro = fileURLToPath(new URL('../node_modules/astro/astro.js', import.meta.url))
const dev = spawn(process.execPath, [astro, 'dev', ...process.argv.slice(2)], { stdio: 'inherit' })
dev.once('exit', (code) => {
  process.exitCode = code ?? 0
  controller.abort()
})
dev.once('error', (error) => {
  console.error(`[cms] Could not start Astro: ${error.message}`)
  process.exitCode = 1
  controller.abort()
})
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    controller.abort()
    dev.kill(signal)
  })
}

async function syncArticles() {
  if (await currentBranch() !== branch) return `Sync paused outside ${branch}.`

  await git(['fetch', '--no-tags', 'origin', `refs/heads/${branch}:${remoteBranch}`])
  const head = await git(['rev-parse', 'HEAD'])
  const incoming = await git(['rev-parse', remoteBranch])
  if (head === incoming) return ''

  const base = await git(['merge-base', head, incoming])
  if (base === incoming) return ''
  if (base !== head) return `Sync paused because local and remote ${branch} have diverged.`

  // Treat a rename as two paths so a move across the allowed folders is rejected.
  const changedPaths = await git(['diff', '--name-only', '--no-renames', '-z', head, incoming])
  const outsideBlog = changedPaths.split('\0').filter(Boolean)
    .some((path) => !contentPaths.some((prefix) => path.startsWith(prefix)))
  if (outsideBlog) return 'Sync paused because the remote update also changes files outside the blog.'

  if (await currentBranch() !== branch || await git(['rev-parse', 'HEAD']) !== head) return ''
  await git(['merge', '--ff-only', incoming])
  return `Synced blog updates to ${incoming.slice(0, 7)}.`
}

console.log(`[cms] Checking origin/${branch} every 15 seconds.`)
let previousMessage = ''
while (!controller.signal.aborted) {
  let message
  try {
    message = await syncArticles()
  } catch (error) {
    if (controller.signal.aborted) break
    message = `Sync paused: ${error.stderr?.trim() || error.message}`
  }
  if (message && message !== previousMessage) console.log(`[cms] ${message}`)
  previousMessage = message
  await delay(15_000, undefined, { signal: controller.signal }).catch((error) => {
    if (error.name !== 'AbortError') throw error
  })
}
