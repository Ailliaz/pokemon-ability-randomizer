import { copyFileSync, readdirSync } from 'fs'
import { join } from 'path'

const bundleDir = 'src-tauri/target/release/bundle'
const src = 'HOW_TO_RUN.txt'

// Copy instructions next to every bundle output
const targets = [
  join(bundleDir, 'deb'),
  join(bundleDir, 'rpm'),
  join(bundleDir, 'appimage'),
  'src-tauri/target/release',
]

for (const dir of targets) {
  try {
    copyFileSync(src, join(dir, 'HOW_TO_RUN.txt'))
    console.log(`Copied HOW_TO_RUN.txt → ${dir}`)
  } catch {}
}
