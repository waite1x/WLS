import { spawn, spawnSync } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'

export class ProcessRunner {
  run(program: string, args: string[], cwd: string): void {
    const result = spawnSync(program, args, {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32'
    })
    if (result.error) throw result.error
    if (result.status !== 0) throw new Error(`${program} exited with status ${result.status}`)
  }

  start(program: string, args: string[], cwd: string, env = process.env): ChildProcess {
    return spawn(program, args, { cwd, stdio: 'inherit', env })
  }
}
