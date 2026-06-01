import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BidService } from './bid.service';
import { BidResolver } from './bid.resolver';
import { Bid, BidSchema } from './entities/bid.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
     imports: [
          MongooseModule.forFeature([{ name: Bid.name, schema: BidSchema }]),
          AuthModule,
     ],
     providers: [BidResolver, BidService],
     exports: [BidService],
})
export class BidModule { }
