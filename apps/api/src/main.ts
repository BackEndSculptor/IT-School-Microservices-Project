import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app/app.module';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
  const globalPrefix = 'api';
	app.setGlobalPrefix(globalPrefix);
	const port = process.env.PORT || 3333;
	await app.listen(port);
	Logger.log(
		`🚀 API is running on: http://localhost:${port}/${globalPrefix}`
	);
}

bootstrap();


// Запуск приложения
// nx serve api
// nx run api:serve
// nx run-many --target=build --all --parallel

// nx run-many --target=lint --all --parallel

//Bild
// nx build api
//nx run-many --target=build --all --parallel
