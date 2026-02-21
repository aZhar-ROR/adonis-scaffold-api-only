import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { createUserValidator, updateUserValidator } from '#validators/user'
import { DateTime } from 'luxon'

export default class UsersController {
  async index({ response }: HttpContext) {
    const users = await User.query().whereNull('deleted_at').orderBy('id', 'desc')

    return response.ok({
      data: users.map((user) => this.serializeUser(user)),
    })
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createUserValidator)

    const existing = await User.query().where('email', payload.email).whereNull('deleted_at').first()
    if (existing) {
      return response.conflict({ message: 'Email is already in use' })
    }

    const user = await User.create({
      fullName: payload.fullName,
      email: payload.email,
      password: payload.password,
      role: payload.role ?? 'user',
      isActive: payload.isActive ?? true,
    })

    return response.created({
      message: 'User created successfully',
      data: this.serializeUser(user),
    })
  }

  async show({ params, auth, response }: HttpContext) {
    const currentUser = auth.user!
    const targetId = Number(params.id)

    if (currentUser.role !== 'admin' && currentUser.id !== targetId) {
      return response.forbidden({ message: 'You can only view your own account' })
    }

    const user = await User.query().where('id', targetId).whereNull('deleted_at').first()
    if (!user) {
      return response.notFound({ message: 'User not found' })
    }

    return response.ok({ data: this.serializeUser(user) })
  }

  async update({ params, auth, request, response }: HttpContext) {
    const currentUser = auth.user!
    const targetId = Number(params.id)

    if (currentUser.role !== 'admin' && currentUser.id !== targetId) {
      return response.forbidden({ message: 'You can only update your own account' })
    }

    const user = await User.query().where('id', targetId).whereNull('deleted_at').first()
    if (!user) {
      return response.notFound({ message: 'User not found' })
    }

    const payload = await request.validateUsing(updateUserValidator)

    if (payload.email && payload.email !== user.email) {
      const exists = await User.query().where('email', payload.email).whereNot('id', user.id).whereNull('deleted_at').first()
      if (exists) {
        return response.conflict({ message: 'Email is already in use' })
      }
    }

    if (currentUser.role !== 'admin') {
      delete payload.role
      delete payload.isActive
    }

    user.merge(payload)
    await user.save()

    return response.ok({
      message: 'User updated successfully',
      data: this.serializeUser(user),
    })
  }

  async destroy({ params, auth, response }: HttpContext) {
    const currentUser = auth.user!
    const targetId = Number(params.id)

    if (currentUser.role !== 'admin' && currentUser.id !== targetId) {
      return response.forbidden({ message: 'You can only delete your own account' })
    }

    const user = await User.query().where('id', targetId).whereNull('deleted_at').first()
    if (!user) {
      return response.notFound({ message: 'User not found' })
    }

    user.deletedAt = DateTime.utc()
    user.isActive = false
    await user.save()

    if (currentUser.id === user.id && currentUser.currentAccessToken) {
      await User.accessTokens.delete(currentUser, currentUser.currentAccessToken.identifier)
    }

    return response.ok({ message: 'User soft deleted successfully' })
  }

  private serializeUser(user: User) {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }
  }
}
