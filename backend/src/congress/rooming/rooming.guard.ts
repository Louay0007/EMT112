import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common'
import { UserRole } from '../../common/enums/user-role.enum'

@Injectable()
export class OrganizerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest()
    const user = req.user
    return !!user && user.role === UserRole.ORGANIZER
  }
}


