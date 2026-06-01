import { ObjectType } from "@nestjs/graphql";
import { Paginated } from "src/common/dto/pagination.response";
import { Player } from "../entities/player.entity";

@ObjectType()
export class PaginatedPlayerResponse extends Paginated(Player) { }
