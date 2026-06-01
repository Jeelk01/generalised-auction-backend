import { Query, Resolver } from "@nestjs/graphql";

@Resolver()
export class AppResolver{
     @Query(() => String)
     async Hello(){
          return '🎉 Server running properly'
     }
}