
import { Module } from '@nestjs/common';
import { AuctionService } from './auction.service';
import { AuctionResolver } from './auction.resolver';
import { RedisModule } from 'src/redis/redis.module';
import { PlayerModule } from 'src/player/player.module';
import { TeamModule } from 'src/team/team.module';
import { BidModule } from 'src/bid/bid.module';
import { BidLogModule } from 'src/bid-log/bid-log.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [RedisModule, PlayerModule, TeamModule, BidLogModule, BidModule, AuthModule],
  providers: [AuctionService, AuctionResolver],
  exports: [AuctionService],
})
export class AuctionModule { }
