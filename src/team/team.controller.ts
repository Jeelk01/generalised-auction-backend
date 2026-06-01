import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { TeamService } from "./team.service";

@Controller('team')
export class TeamController {
     constructor(private readonly teamService: TeamService) { }

     @Post('import')
     @UseInterceptors(FileInterceptor('file'))
     async importTeams(@UploadedFile() file: Express.Multer.File) {
          if (!file) {
               throw new BadRequestException('File is required');
          }
          return this.teamService.importTeams(file.buffer);
     }
}
