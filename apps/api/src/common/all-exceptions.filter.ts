import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { ThrottlerException } from "@nestjs/throttler";
import { Prisma } from "@prisma/client";
import { ERROR_MESSAGES_AR, type ErrorCode } from "@matjarak/shared";
import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { Logger } from "nestjs-pino";
import { ZodError } from "zod";
import { AppException } from "./app-exception";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { id?: string; url?: string; method?: string }>();
    const requestId = request.id ?? randomUUID();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let code: ErrorCode = "INTERNAL";
    let message = ERROR_MESSAGES_AR.INTERNAL;
    let details: unknown;

    if (exception instanceof AppException) {
      status = exception.getStatus();
      code = exception.code;
      message = exception.message;
      details = exception.details;
    } else if (exception instanceof ThrottlerException) {
      status = HttpStatus.TOO_MANY_REQUESTS;
      code = "RATE_LIMITED";
      message = ERROR_MESSAGES_AR.RATE_LIMITED;
    } else if (exception instanceof ZodError) {
      status = HttpStatus.BAD_REQUEST;
      code = "VALIDATION_FAILED";
      message = ERROR_MESSAGES_AR.VALIDATION_FAILED;
      details = exception.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      }));
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === "P2002") {
        status = HttpStatus.CONFLICT;
        code = "CONFLICT";
        message = ERROR_MESSAGES_AR.CONFLICT;
      } else if (exception.code === "P2025") {
        status = HttpStatus.NOT_FOUND;
        code = "NOT_FOUND";
        message = ERROR_MESSAGES_AR.NOT_FOUND;
      } else {
        status = HttpStatus.BAD_REQUEST;
        code = "VALIDATION_FAILED";
        message = ERROR_MESSAGES_AR.VALIDATION_FAILED;
      }
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      if (status === HttpStatus.UNAUTHORIZED) {
        code = "UNAUTHENTICATED";
        message = ERROR_MESSAGES_AR.UNAUTHENTICATED;
      } else if (status === HttpStatus.FORBIDDEN) {
        code = "FORBIDDEN";
        message = ERROR_MESSAGES_AR.FORBIDDEN;
      } else if (status === HttpStatus.NOT_FOUND) {
        code = "NOT_FOUND";
        message = ERROR_MESSAGES_AR.NOT_FOUND;
      } else if (status === HttpStatus.TOO_MANY_REQUESTS) {
        code = "RATE_LIMITED";
        message = ERROR_MESSAGES_AR.RATE_LIMITED;
      } else {
        code = "VALIDATION_FAILED";
        message = ERROR_MESSAGES_AR.VALIDATION_FAILED;
      }
    }

    if (status >= 500) {
      this.logger.error({ err: exception, requestId, path: request.url, method: request.method }, "unhandled error");
    }

    response.setHeader("X-Request-Id", requestId);
    response.status(status).json({
      error: {
        code,
        message,
        requestId,
        ...(details ? { details } : {}),
      },
    });
  }
}