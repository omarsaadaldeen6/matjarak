import { ApiBody } from "@nestjs/swagger";
import { z, type ZodType } from "zod";

export function ZodBody(schema: ZodType): MethodDecorator {
  let jsonSchema: Record<string, unknown>;
  try {
    jsonSchema = z.toJSONSchema(schema, { target: "openapi-3.0" }) as Record<string, unknown>;
    delete jsonSchema.$schema;
  } catch {
    jsonSchema = { type: "object" };
  }
  return ApiBody({ schema: jsonSchema as never });
}