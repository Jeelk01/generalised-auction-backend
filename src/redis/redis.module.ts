
import { Module, Global, Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const REDIS_CLIENT = 'REDIS_CLIENT';

const redisProvider: Provider = {
     provide: REDIS_CLIENT,
     useFactory: (configService: ConfigService) => {
          return new Redis(configService.get<string>('REDIS_URL') || 'redis://localhost:6379');
     },
     inject: [ConfigService],
};

@Global()
@Module({
     providers: [redisProvider],
     exports: [redisProvider],
})
export class RedisModule { }
