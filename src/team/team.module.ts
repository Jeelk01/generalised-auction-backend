import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TeamService } from './team.service';
import { TeamResolver } from './team.resolver';
import { Team, TeamSchema } from './entities/team.entity';
import { PlayerModule } from 'src/player/player.module';
import { HashModule } from 'src/hash/hash.module';
import { AuthModule } from 'src/auth/auth.module';
import { TeamController } from './team.controller';

@Module({
     imports: [
          MongooseModule.forFeature([{ name: Team.name, schema: TeamSchema }]),
          forwardRef(() => PlayerModule),
          HashModule,
          AuthModule,
     ],
     providers: [TeamResolver, TeamService],
     controllers: [TeamController],
     exports: [TeamService],
})
export class TeamModule { }
