import vine from '@vinejs/vine'

export const createUserValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).maxLength(120),
    email: vine.string().trim().email().normalizeEmail(),
    password: vine.string().minLength(8).maxLength(64),
    role: vine.enum(['admin', 'user'] as const).optional(),
    isActive: vine.boolean().optional(),
  })
)

export const updateUserValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).maxLength(120).optional(),
    email: vine.string().trim().email().normalizeEmail().optional(),
    password: vine.string().minLength(8).maxLength(64).optional(),
    role: vine.enum(['admin', 'user'] as const).optional(),
    isActive: vine.boolean().optional(),
  })
)
