import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// data: unknown
//
// Это значение, которое можно передать в декоратор при его использовании.
//
// Например: @UserId('something') userId — в этом случае 'something' попадёт в data.
//
// В твоём примере оно не используется, поэтому unknown.
//
// ctx: ExecutionContext
//
// Это объект, который содержит информацию о текущем запросе.
//
// Позволяет работать с HTTP, WebSocket, RPC и т.д.
//
// ctx.switchToHttp().getRequest() — возвращает объект Request (обычный Express/HTTP request).
//
// getRequest()?.user
//
// user устанавливается Guard’ом (JWTAuthGuard) после успешной аутентификации.
//
// То есть этот декоратор возвращает именно пользователя или ID пользователя, который мы положили в req.user через validate.
export const UserId = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
	return ctx.switchToHttp().getRequest()?.user;
})
