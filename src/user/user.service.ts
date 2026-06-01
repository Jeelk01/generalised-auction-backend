
import { Injectable, BadRequestException, UnauthorizedException, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './entities/user.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { HashService } from '../hash/hash.service';
import { read, utils } from 'xlsx';

@Injectable()
export class UserService implements OnModuleInit {

     constructor(
          @InjectModel(User.name) private userModel: Model<UserDocument>,
          private hashService: HashService,
          private configService: ConfigService,
     ) { }

     async onModuleInit() {
          try {
               await this.userModel.collection.dropIndex('username_1');
               console.log('Successfully dropped/removed obsolete index: username_1');
          } catch (error) {
               // Index might not exist, which is fine.
          }

          // Check for Admin
          const adminExists = await this.userModel.findOne({ role: 'ADMIN' });
          if (!adminExists) {
               const adminRollNo = this.configService.get<string>('ADMIN_ROLL_NO') || 'ADMIN';
               const adminPassword = this.configService.get<string>('ADMIN_PASSWORD') || 'admin123';
               const adminName = this.configService.get<string>('ADMIN_NAME') || 'Administrator';

               const hashedPassword = await this.hashService.hash(adminPassword);

               await this.userModel.create({
                    name: adminName,
                    rollNo: adminRollNo,
                    password: hashedPassword,
                    role: 'ADMIN'
               });
               console.log(`Default Admin created: ${adminRollNo} / ${adminPassword}`);
          }
     }

     async importUsers(fileBuffer: Buffer) {
          const workbook = read(fileBuffer, { type: 'buffer' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const data: any[] = utils.sheet_to_json(worksheet);

          const success: string[] = [];
          const failed: any[] = [];

          for (const row of data) {
               try {
                    const { name, rollNo, role, password } = row;

                    if (!name || !rollNo) {
                         failed.push({ ...row, reason: 'Missing name or rollNo' });
                         continue;
                    }

                    const existingUser = await this.userModel.findOne({ rollNo });
                    if (existingUser) {
                         failed.push({ ...row, reason: 'User already exists' });
                         continue;
                    }

                    // Default password if not provided
                    const plainPassword = password ? password.toString() : '12345678';
                    const hashedPassword = await this.hashService.hash(plainPassword);

                    await this.userModel.create({
                         name,
                         rollNo,
                         role: role || 'USER',
                         password: hashedPassword
                    });

                    success.push(rollNo);
               } catch (error) {
                    failed.push({ ...row, reason: error.message });
               }
          }

          return {
               message: 'Import process completed',
               successCount: success.length,
               failedCount: failed.length,
               success,
               failed
          };
     }

     async create(createUserInput: CreateUserInput): Promise<User> {
          const existingUser = await this.userModel.findOne({ rollNo: createUserInput.rollNo });
          if (existingUser) {
               throw new BadRequestException('User with this Roll No already exists');
          }

          const hashedPassword = await this.hashService.hash(createUserInput.password);
          const user = new this.userModel({
               ...createUserInput,
               password: hashedPassword,
          });
          return user.save();
     }

     async update(id: string, updateUserInput: UpdateUserInput): Promise<User> {
          const user = await this.userModel.findById(new Types.ObjectId(id));
          if (!user) {
               throw new BadRequestException('User not found');
          }

          if (updateUserInput.password) {
               updateUserInput.password = await this.hashService.hash(updateUserInput.password);
          }

          return this.userModel.findByIdAndUpdate(new Types.ObjectId(id), updateUserInput, { new: true }).exec() as unknown as User;
     }

     async remove(id: string): Promise<User> {
          return this.userModel.findByIdAndDelete(new Types.ObjectId(id)).exec() as unknown as User;
     }

     async findAll(): Promise<User[]> {
          return this.userModel.find().exec();
     }

     async findByRollNo(rollNo: string): Promise<User | null> {
          return this.userModel.findOne({ rollNo }).select('+password').exec();
     }

     async findById(id: string): Promise<User | null> {
          return this.userModel.findById(new Types.ObjectId(id)).exec();
     }

     async findByIdWithPassword(id: string): Promise<User | null> {
          return this.userModel
               .findById(new Types.ObjectId(id))
               .select('+password')
               .exec();
     }

     async bulkResetPassword(ids: string[], newPassword: string) {
          const hashedPassword = await this.hashService.hash(newPassword);

          const success: string[] = [];
          const failed: string[] = [];

          for (const id of ids) {
               if (!Types.ObjectId.isValid(id)) {
                    failed.push(id);
                    continue;
               }

               const result = await this.userModel.updateOne(
                    { _id: new Types.ObjectId(id) },
                    { $set: { password: hashedPassword } },
               );

               if (result.modifiedCount === 1) {
                    success.push(id);
               } else {
                    failed.push(id);
               }
          }

          return {
               code: 200,
               success: true,
               message: 'passswords reset successfully',
               data: {
                    successCount: success.length,
                    failedCount: failed.length,
                    success,
                    failed,
               }
          };
     }

     async resetPassword(
          id: string,
          oldPassword: string,
          newPassword: string,
     ) {
          const user = await this.findByIdWithPassword(id);

          if (!user) {
               throw new BadRequestException('User not found');
          }

          const isMatch = await this.hashService.compare(
               oldPassword,
               user.password,
          );

          if (!isMatch) {
               throw new UnauthorizedException('Old password is incorrect');
          }

          const hashedPassword = await this.hashService.hash(newPassword);

          user.password = hashedPassword;
          await (user as UserDocument).save();

          return {
               code: 200,
               success: true,
               message: 'Password reset successfully',
          };
     }
}
