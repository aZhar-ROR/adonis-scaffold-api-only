import type { HttpContext } from '@adonisjs/core/http'

export default class IsAdminMiddleware {
  async handle({ auth, response }: HttpContext, next: () => Promise<void>) {
    const user = auth.user

    if (!user || user.role !== 'admin') {
      return response.forbidden({ message: 'Only admins can perform this action' })
    }

    await next()
  }
}
