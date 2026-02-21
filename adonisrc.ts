import { defineConfig } from '@adonisjs/core/app'

export default defineConfig({
  directories: {
    config: './config',
    public: './public',
    database: './database',
    resources: './resources',
  },
  providers: [
    () => import('@adonisjs/core/providers/app_provider'),
    () => import('@adonisjs/core/providers/hash_provider'),
    () => import('@adonisjs/core/providers/vinejs_provider'),
    () => import('@adonisjs/lucid/database_provider'),
    () => import('@adonisjs/auth/auth_provider'),
    () => import('@adonisjs/cors/cors_provider'),
  ],
  preloads: [() => import('#start/kernel'), () => import('#start/routes')],
  commands: [() => import('@adonisjs/core/commands'), () => import('@adonisjs/lucid/commands')],
})
