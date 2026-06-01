import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BidLogService } from './bid-log.service';
import { BidLogResolver } from './bid-log.resolver';
import { BidLog, BidLogSchema } from './entities/bid-log.entity';
import { PlayerModule } from 'src/player/player.module';
import { TeamModule } from 'src/team/team.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
     imports: [
          MongooseModule.forFeature([{ name: BidLog.name, schema: BidLogSchema }]),
          PlayerModule,
          TeamModule,
          AuthModule,
     ],
     providers: [BidLogResolver, BidLogService],
     exports: [BidLogService],
})
export class BidLogModule { }
