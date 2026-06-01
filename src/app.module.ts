
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RedisModule } from './redis/redis.module';
import { HashModule } from './hash/hash.module';
import { AppResolver } from './app.resolver';

import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { PlayerModule } from './player/player.module';
import { TeamModule } from './team/team.module';
import { BidModule } from './bid/bid.module';
import { BidLogModule } from './bid-log/bid-log.module';
import { AppGateway } from './app.gateway';
import { AuctionModule } from './auction/auction.module';

@Module({
  imports: [
    AuthModule,
    UserModule,
    PlayerModule,
    TeamModule,
    BidModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
    }),
    RedisModule,
    HashModule,
    BidLogModule,
    AuctionModule,
  ],
  controllers: [AppController],
  providers: [AppService, AppResolver, AppGateway],
})
export class AppModule { }

