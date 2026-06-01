import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Team, TeamDocument } from './entities/team.entity';
import { CreateTeamInput } from './dto/create-team.input';
import { UpdateTeamInput } from './dto/update-team.input';
import { PaginationInput } from 'src/common/dto/pagination.input';
import { HashService } from 'src/hash/hash.service';
import * as XLSX from 'xlsx';

@Injectable()
export class TeamService {
     constructor(
          @InjectModel(Team.name) private teamModel: Model<TeamDocument>,
          private readonly hashService: HashService
     ) { }

     async importTeams(fileBuffer: Buffer) {
          const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          const teamsToInsert: any[] = [];
          const errors: any[] = [];

          const defaultPassword = "password123";
          const hashedPassword = await this.hashService.hash(defaultPassword);

          for (const row of jsonData) {
               const anyRow = row as any;

               // Mandatory fields
               const name = anyRow['name'];
               const slogan = anyRow['slogan'];
               const rawPassword = anyRow['password'].toString();
               const url = anyRow['url'] || anyRow['logo']; // Support both url and logo columns
               const purse = anyRow['purse'];

               if (!name || !slogan || !rawPassword || !url || purse === undefined) {
                    errors.push({ row, error: 'Missing mandatory fields (name, slogan, password, url/logo, purse)' });
                    continue;
               }

               // Collect meta data (exclude mandatory and known fields)
               const metaData: Record<string, any> = {};
               const knownFields = ['name', 'slogan', 'password', 'url', 'logo', 'purse', 'captain'];

               Object.keys(anyRow).forEach(key => {
                    if (!knownFields.includes(key)) {
                         metaData[key] = anyRow[key];
                    }
               });

               const hashedPassword = await this.hashService.hash(rawPassword);

               teamsToInsert.push({
                    name: String(name),
                    slogan: String(slogan),
                    url: String(url),
                    purse: Number(purse),
                    password: hashedPassword,
                    players: [], // Initialize empty players array
                    metaData: metaData,
                    role: 'TEAM', // Assuming default role if needed, though not in entity explicitly shown but in previous code
               });
          }

          if (teamsToInsert.length > 0) {
               try {
                    // ordered: false ensures that if one fails (e.g. duplicate name), others still insert
                    await this.teamModel.insertMany(teamsToInsert, { ordered: false });
               } catch (error) {
                    // console.error('Partial team import error:', error);
                    // BulkWriteError usually
                    if (error.code === 11000) {
                         // Duplicate key error
                         // We can capture which ones failed if needed, but for now just logging
                    }
               }
          }

          return {
               successCount: teamsToInsert.length,
               errors,
          };
     }

     async create(createTeamInput: CreateTeamInput): Promise<Team> {
          const hashedPassword = await this.hashService.hash(createTeamInput.password);
          const team = new this.teamModel({
               ...createTeamInput,
               password: hashedPassword
          });
          return team.save();
     }

     async findAll(paginationInput: PaginationInput) {
          const { page, limit } = paginationInput;
          const skip = (page - 1) * limit;

          const [data, totalItems] = await Promise.all([
               this.teamModel.find().skip(skip).limit(limit).exec(),
               this.teamModel.countDocuments().exec(),
          ]);

          return {
               data,
               totalItems,
               currentPage: page,
               limit,
               totalPages: Math.ceil(totalItems / limit),
          };
     }

     async findOne(id: string): Promise<Team> {
          const team = await this.teamModel.findById(id).exec();
          if (!team) {
               throw new NotFoundException(`Team with ID ${id} not found`);
          }
          return team;
     }

     async update(id: string, updateTeamInput: UpdateTeamInput): Promise<Team> {
          const updatedTeam = await this.teamModel
               .findByIdAndUpdate(id, updateTeamInput, { new: true })
               .exec();

          if (!updatedTeam) {
               throw new NotFoundException(`Team with ID ${id} not found`);
          }
          return updatedTeam;
     }

     async remove(id: string): Promise<Team> {
          const deletedTeam = await this.teamModel.findByIdAndDelete(id).exec();
          if (!deletedTeam) {
               throw new NotFoundException(`Team with ID ${id} not found`);
          }
          return deletedTeam;
     }
     async verifyPassword(id: string, password: string): Promise<boolean> {
          // Since getOne might not select password by default (if select: false), we need to explicitly select it
          const team = await this.teamModel.findById(id).select('+password').exec();
          if (!team) return false;

          return this.hashService.compare(password, team.password);
     }

     async undoPurchase(teamId: string, playerId: string, amount: number) {
          const team = await this.teamModel.findById(teamId);
          if (!team) throw new NotFoundException('Team not found');

          // Refund
          team.purse += amount;

          // Remove player
          team.players = team.players.filter(p => p.toString() !== playerId);

          await team.save();
          return team;
     }

     async findbyPlayerId(playerId: string) {
          const team = await this.teamModel.findOne({
               players: new Types.ObjectId(playerId)
          }).exec();

          return team?._id.toString();
     }
}
