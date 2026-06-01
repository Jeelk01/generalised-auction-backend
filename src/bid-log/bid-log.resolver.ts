import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent } from '@nestjs/graphql';
import { BidLogService } from './bid-log.service';
import { BidLog } from './entities/bid-log.entity';
import { CreateBidLogInput } from './dto/create-bid-log.input';
import { UpdateBidLogInput } from './dto/update-bid-log.input';
import { PaginationInput } from 'src/common/dto/pagination.input';
import { PaginatedBidLogResponse } from './dto/paginated-bid-log.response';
import { Player } from 'src/player/entities/player.entity';
import { Team } from 'src/team/entities/team.entity';
import { PlayerService } from 'src/player/player.service';
import { TeamService } from 'src/team/team.service';

import { UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/user/enums/role.enum';

@Resolver(() => BidLog)
export class BidLogResolver {
     constructor(
          private readonly bidLogService: BidLogService,
          private readonly playerService: PlayerService,
          private readonly teamService: TeamService
     ) { }

     @Mutation(() => BidLog)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     createBidLog(@Args('createBidLogInput') createBidLogInput: CreateBidLogInput) {
          return this.bidLogService.create(createBidLogInput);
     }

     @Query(() => PaginatedBidLogResponse, { name: 'bidLogs' })
     findAll(@Args('paginationInput') paginationInput: PaginationInput) {
          return this.bidLogService.findAll(paginationInput);
     }

     @Query(() => BidLog, { name: 'bidLog' })
     findOne(@Args('id', { type: () => ID }) id: string) {
          return this.bidLogService.findOne(id);
     }

     @Mutation(() => BidLog)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     updateBidLog(@Args('updateBidLogInput') updateBidLogInput: UpdateBidLogInput) {
          return this.bidLogService.update(updateBidLogInput);
     }

     @ResolveField(() => Player, { nullable: true })
     async player(@Parent() bidLog: BidLog) {
          if (!bidLog.player) return null;
          return this.playerService.findOne(bidLog.player.toString());
     }

     @ResolveField(() => Team, { nullable: true })
     async team(@Parent() bidLog: BidLog) {
          if (!bidLog.team) return null;
          return this.teamService.findOne(bidLog.team.toString());
     }
}
