import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthGuard implements CanActivate {

  constructor(private jwtService: JwtService) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      let request = context.switchToHttp().getRequest();
      const fullToken = String(request.headers.authorization)
      const token = fullToken.split(" ")[1]
      const typeToken = fullToken.split(" ")[0]
      if (!token || typeToken !== "Bearer") {
        throw new UnauthorizedException("ไม่มีสิทธิ")
      }
      const checkAuth = await this.jwtService.verifyAsync(token)
      request.user = checkAuth
      return true
    } catch (err) {
      throw new UnauthorizedException("ไม่มีสิทธิ 401")
    }

  }
}