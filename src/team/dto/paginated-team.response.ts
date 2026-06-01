import { ObjectType } from "@nestjs/graphql";
import { Paginated } from "src/common/dto/pagination.response";
import { Team } from "../entities/team.entity";

@ObjectType()
export class PaginatedTeamResponse extends Paginated(Team) { }
