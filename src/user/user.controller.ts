import { Controller, Post, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { UserService } from "./user.service";
import { AuthGuard } from "src/auth/guards/auth.guard";

@Controller('users')
export class UserController {
     constructor(private readonly userService: UserService) { }


     // Import Users from fixed excel file format
     // name, rollNo, role, password( will be hashed in sevice later )
     @UseGuards(AuthGuard)
     @Post('import')
     @UseInterceptors(FileInterceptor('file'))
     async ImportUsers(@UploadedFile() file: Express.Multer.File) {
          if (!file) {
               throw new BadRequestException('File is required');
          }
          return this.userService.importUsers(file.buffer);
     }
}