import { defineConfig } from '@adonisjs/auth'
import { tokensGuard, tokensUserProvider } from '@adonisjs/auth/access_tokens'
import type { InferAuthenticators } from '@adonisjs/auth/types'

const userProvider = tokensUserProvider({
  tokens: 'accessTokens',
  model: async () => {
    const module = await import('#models/user')
    return { default: module.default }
  },
})

const authConfig = defineConfig({
  default: 'api',
  guards: {
    api: tokensGuard({
      provider: userProvider,
    }),
  },
})

export default authConfig

declare module '@adonisjs/auth/types' {
  interface Authenticators extends InferAuthenticators<typeof authConfig> {}
}
