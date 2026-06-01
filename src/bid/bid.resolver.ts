import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { BidService } from './bid.service';
import { Bid } from './entities/bid.entity';
import { CreateBidInput } from './dto/create-bid.input';
import { UpdateBidInput } from './dto/update-bid.input';
import { PaginationInput } from 'src/common/dto/pagination.input';
import { PaginatedBidResponse } from './dto/paginated-bid.response';

import { UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/user/enums/role.enum';

@Resolver(() => Bid)
export class BidResolver {
     constructor(
          private readonly bidService: BidService,
     ) { }

     @Mutation(() => Bid)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     createBid(@Args('createBidInput') createBidInput: CreateBidInput) {
          return this.bidService.create(createBidInput);
     }

     @Query(() => PaginatedBidResponse, { name: 'bids' })
     findAll(@Args('paginationInput') paginationInput: PaginationInput) {
          return this.bidService.findAll(paginationInput);
     }

     @Query(() => Bid, { name: 'bid' })
     findOne(@Args('id', { type: () => ID }) id: string) {
          return this.bidService.findOne(id);
     }

     @Mutation(() => Bid)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     updateBid(@Args('updateBidInput') updateBidInput: UpdateBidInput) {
          return this.bidService.update(updateBidInput.id, updateBidInput);
     }

     @Mutation(() => Bid)
     @UseGuards(AuthGuard, RolesGuard)
     @Roles(Role.ADMIN)
     removeBid(@Args('id', { type: () => ID }) id: string) {
          return this.bidService.remove(id);
     }

}
