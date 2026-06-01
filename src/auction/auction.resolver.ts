import { Resolver, Mutation, Query, Args, ID, Float } from '@nestjs/graphql';
import { AuctionService } from './auction.service';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/user/enums/role.enum';
import { Player } from 'src/player/entities/player.entity';

@Resolver()
export class AuctionResolver {
     constructor(private readonly auctionService: AuctionService) { }

     @Mutation(() => Boolean)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     async undoSoldPlayer(@Args('playerId', { type: () => ID }) playerId: string) {
          return this.auctionService.undoSoldPlayer(playerId);
     }

     @Mutation(() => Player)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     async directSellPlayer(
          @Args('playerId', { type: () => ID }) playerId: string,
          @Args('teamId', { type: () => ID }) teamId: string,
          @Args('amount', { type: () => Float }) amount: number
     ) {
          return this.auctionService.directSellPlayer(playerId, teamId, amount);
     }

     @Query(() => Player, { nullable: true })
     async getHighestBidPlayer() {
          return this.auctionService.getHighestBidPlayer();
     }
}
