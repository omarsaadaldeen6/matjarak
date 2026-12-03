import { HttpException, HttpStatus } from "@nestjs/common";
import { ERROR_MESSAGES_AR, type ErrorCode } from "@matjarak/shared";

export class AppException extends HttpException {
  constructor(
    public readonly code: ErrorCode,
    status: HttpStatus,
    public readonly details?: unknown,
    message?: string,
  ) {
    super(message ?? ERROR_MESSAGES_AR[code], status);
  }

  static unauthorized(code: ErrorCode = "UNAUTHENTICATED", message?: string) {
    return new AppException(code, HttpStatus.UNAUTHORIZED, undefined, message);
  }

  static forbidden(code: ErrorCode = "FORBIDDEN", message?: string) {
    return new AppException(code, HttpStatus.FORBIDDEN, undefined, message);
  }

  static notFound(code: ErrorCode = "NOT_FOUND", message?: string) {
    return new AppException(code, HttpStatus.NOT_FOUND, undefined, message);
  }

  static conflict(code: ErrorCode = "CONFLICT", message?: string) {
    return new AppException(code, HttpStatus.CONFLICT, undefined, message);
  }

  static badRequest(code: ErrorCode = "VALIDATION_FAILED", details?: unknown) {
    return new AppException(code, HttpStatus.BAD_REQUEST, details);
  }

  static locked(code: ErrorCode = "ACCOUNT_LOCKED") {
    return new AppException(code, HttpStatus.TOO_MANY_REQUESTS);
  }
}