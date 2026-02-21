import type { HttpContext } from "@adonisjs/core/http";
import User from "#models/user";
import { loginValidator, registerValidator } from "#validators/auth";

export default class AuthController {
  async register({ request, response }: HttpContext) {
    const payload = await request.validateUsing(registerValidator);

    const existing = await User.query().where("email", payload.email).first();
    if (existing) {
      return response.conflict({ message: "Email is already in use" });
    }

    const user = await User.create({
      fullName: payload.fullName,
      email: payload.email,
      password: payload.password,
      role: "user",
      isActive: true,
    });

    const token = await User.accessTokens.create(user);

    return response.created({
      message: "User registered successfully",
      data: {
        user: this.serializeUser(user),
        token: token.value!.release(),
      },
    });
  }

  async login({ request, response }: HttpContext) {
    const payload = await request.validateUsing(loginValidator);

    const user = await User.verifyCredentials(payload.email, payload.password) as User;

    if (!user.isActive || user.deletedAt) {
      return response.unauthorized({ message: "Account is inactive" });
    }

    const token = await User.accessTokens.create(user);

    return response.ok({
      message: "Login successful",
      data: {
        user: this.serializeUser(user),
        token: token.value!.release(),
      },
    });
  }

  async logout({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail();

    if (user.currentAccessToken) {
      await User.accessTokens.delete(user as any, user.currentAccessToken.identifier);
    }

    return response.ok({ message: "Logged out successfully" });
  }

  async me({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail();

    // Cast to User type for serialization
    const userData = user as any as User;

    if (userData.deletedAt) {
      return response.unauthorized({ message: "Unauthorized" });
    }

    return response.ok({
      data: this.serializeUser(userData),
    });
  }

  private serializeUser(user: any) {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
