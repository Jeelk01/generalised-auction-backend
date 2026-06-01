import { ObjectType } from "@nestjs/graphql";
import { Paginated } from "src/common/dto/pagination.response";
import { Bid } from "../entities/bid.entity";

@ObjectType()
export class PaginatedBidResponse extends Paginated(Bid) { }
