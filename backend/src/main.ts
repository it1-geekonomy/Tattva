import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalHttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from './common/interceptors/response-transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new GlobalHttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseTransformInterceptor());

  app.enableCors();
  app.setGlobalPrefix('api');

  const config = new DocumentBuilder()
    .setTitle('Tattva API')
    .setDescription('The Tattva Backend API description')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const redocBundlePath = join(
    dirname(require.resolve('redoc/package.json')),
    'bundles/redoc.standalone.js',
  );
  const redocBundle = readFileSync(redocBundlePath, 'utf8');

  app.getHttpAdapter().get(
    '/api/redoc-bundle.js',
    (
      _req: unknown,
      res: { type: (contentType: string) => { send: (body: string) => void } },
    ) => {
      res.type('application/javascript').send(redocBundle);
    },
  );

  app.getHttpAdapter().get(
    '/api/redoc',
    (
      _req: unknown,
      res: { type: (contentType: string) => { send: (body: string) => void } },
    ) => {
      res.type('text/html').send(`<!DOCTYPE html>
<html>
  <head>
    <title>Tattva API Reference — Redoc</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>body { margin: 0; padding: 0; font-family: sans-serif; }</style>
  </head>
  <body>
    <div id="redoc-container"></div>
    <script type="module">
      import { init } from '/api/redoc-bundle.js';
      init('/api/docs-json', { scrollYOffset: 0 }, document.getElementById('redoc-container'));
    </script>
  </body>
</html>`);
    },
  );

  const port = process.env.PORT ?? 6061;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`Application is running on: http://localhost:${port}/api`);
  // eslint-disable-next-line no-console
  console.log(`Swagger docs available at: http://localhost:${port}/api/docs`);
  // eslint-disable-next-line no-console
  console.log(`Redoc docs available at: http://localhost:${port}/api/redoc`);
}
bootstrap();
