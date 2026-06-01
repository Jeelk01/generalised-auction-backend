import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PlayerService } from './player.service';
import { PlayerResolver } from './player.resolver';
import { PlayerController } from './player.controller';
import { Player, PlayerSchema } from './entities/player.entity';
import { TeamModule } from 'src/team/team.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
     imports: [
          MongooseModule.forFeature([{ name: Player.name, schema: PlayerSchema }]),
          forwardRef(() => TeamModule),
          AuthModule,
     ],
     controllers: [PlayerController],
     providers: [PlayerResolver, PlayerService],
     exports: [PlayerService],
})
export class PlayerModule { }