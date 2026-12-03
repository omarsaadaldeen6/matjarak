import { ArgumentMetadata, Injectable, PipeTransform } from "@nestjs/common";
import { ZodError, type ZodType } from "zod";
import { AppException } from "./app-exception";

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    const result = this.schema.safeParse(value);
    if (result.success) return result.data;
    if (result.error instanceof ZodError) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      }));
      throw AppException.badRequest("VALIDATION_FAILED", details);
    }
    throw AppException.badRequest("VALIDATION_FAILED");
  }
}