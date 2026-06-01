import { ObjectType } from "@nestjs/graphql";
import { Paginated } from "src/common/dto/pagination.response";
import { BidLog } from "../entities/bid-log.entity";

@ObjectType()
export class PaginatedBidLogResponse extends Paginated(BidLog) { }
