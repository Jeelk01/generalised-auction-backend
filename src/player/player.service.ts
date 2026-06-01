import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Player, PlayerDocument } from './entities/player.entity';
import { PaginationInput } from 'src/common/dto/pagination.input';
import { CreatePlayerInput } from './dto/create-player.dto';
import { UpdatePlayerInput } from './dto/update-player.dto';
import { FilterPlayerInput } from './dto/filter-player.dto';
import * as XLSX from 'xlsx';

@Injectable()
export class PlayerService {
     constructor(@InjectModel(Player.name) private playerModel: Model<PlayerDocument>) { }

     async create(createPlayerInput: CreatePlayerInput): Promise<Player> {
          const player = new this.playerModel(createPlayerInput);
          return player.save();
     }

     async findAll(paginationInput: PaginationInput, filterInput?: FilterPlayerInput) {
          const { page, limit } = paginationInput;
          const skip = (page - 1) * limit;

          const query: any = {};

          if (filterInput) {
               if (filterInput.search) {
                    query.$or = [
                         { name: { $regex: filterInput.search, $options: 'i' } },
                         { rollNo: { $regex: filterInput.search, $options: 'i' } },
                    ];
               }
               if (filterInput.minPrice !== undefined || filterInput.maxPrice !== undefined) {
                    query.basePrice = {};
                    if (filterInput.minPrice !== undefined) query.basePrice.$gte = filterInput.minPrice;
                    if (filterInput.maxPrice !== undefined) query.basePrice.$lte = filterInput.maxPrice;
               }
               if (filterInput.isSold !== undefined) query.isSold = filterInput.isSold;
               if (filterInput.isUnsold !== undefined) query.isUnsold = filterInput.isUnsold;
               if (filterInput.teamId) query.teamRef = filterInput.teamId;
          }

          const [data, totalItems] = await Promise.all([
               this.playerModel.find(query).skip(skip).limit(limit).exec(),
               this.playerModel.countDocuments(query).exec(),
          ]);

          console.log("Data: ", data);


          return {
               data,
               totalItems,
               currentPage: page,
               limit,
               totalPages: Math.ceil(totalItems / limit),
          };
     }

     async update(id: string, updatePlayerInput: UpdatePlayerInput): Promise<Player> {
          const player = await this.playerModel.findByIdAndUpdate(id, updatePlayerInput, { new: true }).exec();
          if (!player) {
               throw new BadRequestException(`Player with ID ${id} not found`);
          }
          return player;
     }

     async remove(id: string): Promise<Player> {
          const player = await this.playerModel.findByIdAndDelete(id).exec();
          if (!player) {
               throw new BadRequestException(`Player with ID ${id} not found`);
          }
          return player;
     }

     async importPlayers(fileBuffer: Buffer) {
          const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          const playersToInsert: any[] = [];
          const errors: any[] = [];

          for (const row of jsonData) {
               const anyRow = row as any;
               // Mandatory fields
               const rollNo = anyRow['rollNo'];
               const name = anyRow['name'];
               const url = anyRow['url']; // Optional in entity? User said mandatory in controller comment
               const basePrice = anyRow['basePrice'];

               if (!rollNo || !name) {
                    errors.push({ row, error: 'Missing mandatory fields (rollNo, name)' });
                    continue;
               }

               // Extract dynamic stats
               const stats = { ...anyRow };
               delete stats['rollNo'];
               delete stats['name'];
               delete stats['url'];
               delete stats['basePrice'];

               playersToInsert.push({
                    rollNo: String(rollNo),
                    name: String(name),
                    url: url ? String(url) : null,
                    basePrice: basePrice ? Number(basePrice) : 0,
                    stats,
               });
          }

          if (playersToInsert.length > 0) {
               // Bulk write or insertMany
               // Using insertMany with ordered: false to continue if some duplicate rollNos fail
               try {
                    await this.playerModel.insertMany(playersToInsert, { ordered: false });
               } catch (error) {
                    // Handle duplicate key errors or partial success
                    console.error('Partial import error:', error);
               }
          }

          return {
               successCount: playersToInsert.length,
               errors,
          };
     }
     async findOne(id: string): Promise<Player> {
          const player = await this.playerModel.findById(id).exec();
          if (!player) {
               throw new BadRequestException(`Player with ID ${id} not found`);
          }
          return player;
     }

     async findMany(ids: string[]): Promise<Player[]> {
          return this.playerModel.find({ _id: { $in: ids } }).exec();
     }

     async getPlayerCounts() {
          const [total, sold, unsold] = await Promise.all([
               this.playerModel.countDocuments({}),
               this.playerModel.countDocuments({ isSold: true }),
               this.playerModel.countDocuments({ isUnsold: true }),
          ]);

          return {
               total,
               sold,
               unsold,
               remaining: total - (sold + unsold)
          };
     }

     async undoSold(playerId: string) {
          return this.playerModel.findByIdAndUpdate(playerId, {
               isSold: false,
               soldPrice: 0,
               teamRef: null,
               isUnsold: false // Just in case
          }, { new: true });
     }

     async findHighestSold(): Promise<Player | null> {
          return this.playerModel.findOne({ isSold: true }).sort({ soldPrice: -1 }).exec();
     }
}