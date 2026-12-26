import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Automatically resolve GitHub Pages subpath (e.g. /arcade-points-calculator/)
// when built inside GitHub Actions; keep '/' for local dev & custom domains.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1]
const isGhActions = process.env.GITHUB_ACTIONS === 'true'
const base = isGhActions && repoName && !repoName.endsWith('.github.io')
  ? `/${repoName}/`
  : '/'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
})
