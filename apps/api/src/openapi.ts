import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { env } from "./config/env";

export function buildOpenApiDocument(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle("Matjarak API")
    .setDescription(
      "واجهة برمجة متجرَك — منصة إدارة متاجر متعددة المستأجرين. كل الطلبات تتطلب توكن وصول عدا نقاط المصادقة العامة.",
    )
    .setVersion("1.0.0")
    .addBearerAuth()
    .addServer(`http://127.0.0.1:${env.API_PORT}`, "Local")
    .build();
  return SwaggerModule.createDocument(app, config);
}