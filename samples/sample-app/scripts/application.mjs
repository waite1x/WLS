import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const root = resolve(import.meta.dirname, '..')
export const hostDirectory = join(root, 'host')
const projects = readdirSync(hostDirectory).filter(file => file.endsWith('.csproj'))
if (projects.length !== 1) throw new Error(`Expected one host project in ${hostDirectory}, found ${projects.length}`)
export const hostPath = join(hostDirectory, projects[0])

export function run(program, args) {
  execFileSync(program, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })
}
