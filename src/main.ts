import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const port = process.env.PORT || 447;
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.enableCors();
  await app.listen(port, () => {
    console.log(`Server Is Running On http://localhost:${port}`);
  });
}
bootstrap();

