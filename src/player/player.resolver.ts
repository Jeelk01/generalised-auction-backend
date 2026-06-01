import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent } from '@nestjs/graphql';
import { PlayerService } from './player.service';
import { Player } from './entities/player.entity';
import { PaginationInput } from 'src/common/dto/pagination.input';
import { PaginatedPlayerResponse } from './dto/paginated-player.response';
import { CreatePlayerInput } from './dto/create-player.dto';
import { UpdatePlayerInput } from './dto/update-player.dto';
import { FilterPlayerInput } from './dto/filter-player.dto';
import { Team } from 'src/team/entities/team.entity';
import { TeamService } from 'src/team/team.service';
import { Inject, forwardRef } from '@nestjs/common';

import { UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/user/enums/role.enum';

@Resolver(() => Player)
export class PlayerResolver {
     constructor(
          private readonly playerService: PlayerService,
          @Inject(forwardRef(() => TeamService)) private readonly teamService: TeamService
     ) { }

     @Mutation(() => Player)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN, Role.TEAM)
     createPlayer(@Args('createPlayerInput') createPlayerInput: CreatePlayerInput) {
          return this.playerService.create(createPlayerInput);
     }

     @Query(() => PaginatedPlayerResponse, { name: 'players' })
     findAll(
          @Args('paginationInput') paginationInput: PaginationInput,
          @Args('filterInput', { nullable: true }) filterInput?: FilterPlayerInput
     ) {
          return this.playerService.findAll(paginationInput, filterInput);
     }

     @Mutation(() => Player)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN, Role.TEAM)
     updatePlayer(@Args('updatePlayerInput') updatePlayerInput: UpdatePlayerInput) {
          return this.playerService.update(updatePlayerInput._id, updatePlayerInput);
     }

     @Mutation(() => Player)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     removePlayer(@Args('id', { type: () => ID }) id: string) {
          return this.playerService.remove(id);
     }

     @ResolveField(() => Team, { nullable: true })
     async team(@Parent() player: Player) {
          if (!player.team) return null;
          return this.teamService.findOne(player.team.toString());
     }
}