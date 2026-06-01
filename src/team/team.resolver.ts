import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent } from '@nestjs/graphql';
import { TeamService } from './team.service';
import { Team } from './entities/team.entity';
import { CreateTeamInput } from './dto/create-team.input';
import { UpdateTeamInput } from './dto/update-team.input';
import { PaginationInput } from 'src/common/dto/pagination.input';
import { PaginatedTeamResponse } from './dto/paginated-team.response';
import { Player } from 'src/player/entities/player.entity';
import { PlayerService } from 'src/player/player.service';
import { Inject, forwardRef } from '@nestjs/common';

import { UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/user/enums/role.enum';

@Resolver(() => Team)
export class TeamResolver {
     constructor(
          private readonly teamService: TeamService,
          @Inject(forwardRef(() => PlayerService)) private readonly playerService: PlayerService
     ) { }

     @Mutation(() => Team)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     createTeam(@Args('createTeamInput') createTeamInput: CreateTeamInput) {
          return this.teamService.create(createTeamInput);
     }

     @Query(() => PaginatedTeamResponse, { name: 'teams' })
     findAll(@Args('paginationInput') paginationInput: PaginationInput) {
          return this.teamService.findAll(paginationInput);
     }

     @Query(() => Team, { name: 'team' })
     findOne(@Args('id', { type: () => ID }) id: string) {
          return this.teamService.findOne(id);
     }

     @Mutation(() => Team)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     updateTeam(@Args('updateTeamInput') updateTeamInput: UpdateTeamInput) {
          return this.teamService.update(updateTeamInput.id, updateTeamInput);
     }

     @Mutation(() => Team)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     removeTeam(@Args('id', { type: () => ID }) id: string) {
          return this.teamService.remove(id);
     }

     @ResolveField(() => [Player])
     async players(@Parent() team: Team) {
          // If players is explicit (array of IDs)
          if (team.players && team.players.length > 0) {
               return this.playerService.findMany(team.players.map(p => p.toString()));
          }
          return [];
     }
}
