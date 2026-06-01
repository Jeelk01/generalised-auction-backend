import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { PlayerService } from "./player.service";

@Controller('player')
export class PlayerController {
     constructor(private readonly playerService: PlayerService) { }

     @Post('import')
     @UseInterceptors(FileInterceptor('file'))
     async importPlayers(@UploadedFile() file: Express.Multer.File) {
          if (!file) {
               throw new BadRequestException('File is required');
          }
          return this.playerService.importPlayers(file.buffer);
     }
}