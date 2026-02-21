import { HttpContext, ExceptionHandler } from '@adonisjs/core/http'

export default class HttpExceptionHandler extends ExceptionHandler {
  protected debug = false

  async handle(error: any, ctx: HttpContext) {
    const status = error.status || 500

    if (status === 422) {
      return ctx.response.status(422).send({
        message: 'Validation failed',
        errors: error.messages,
      })
    }

    return ctx.response.status(status).send({
      message: error.message || 'Internal server error',
    })
  }
}
