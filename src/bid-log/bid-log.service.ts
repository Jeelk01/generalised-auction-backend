import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BidLog, BidLogDocument } from './entities/bid-log.entity';
import { CreateBidLogInput } from './dto/create-bid-log.input';
import { UpdateBidLogInput } from './dto/update-bid-log.input';
import { PaginationInput } from 'src/common/dto/pagination.input';

@Injectable()
export class BidLogService {
     constructor(@InjectModel(BidLog.name) private bidLogModel: Model<BidLogDocument>) { }

     async create(createBidLogInput: CreateBidLogInput): Promise<BidLog> {
          const { playerId, status } = createBidLogInput;

          // Check if an active log already exists for this player? 
          // For now, just create a new one.

          const bidLog = new this.bidLogModel({
               player: new Types.ObjectId(playerId),
               status: status || 'PENDING',
               bids: [],
          });
          return bidLog.save();
     }

     async findAll(paginationInput: PaginationInput) {
          const { page, limit } = paginationInput;
          const skip = (page - 1) * limit;

          const [data, totalItems] = await Promise.all([
               this.bidLogModel.find().sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
               this.bidLogModel.countDocuments().exec(),
          ]);

          return {
               data,
               totalItems,
               currentPage: page,
               limit,
               totalPages: Math.ceil(totalItems / limit),
          };
     }

     async findOne(id: string): Promise<BidLog> {
          const bidLog = await this.bidLogModel.findById(id).exec();
          if (!bidLog) {
               throw new NotFoundException(`BidLog with ID ${id} not found`);
          }
          return bidLog;
     }

     async findByPlayer(playerId: string): Promise<BidLog | null> {
          const filter: any = { player: new Types.ObjectId(playerId) };
          return this.bidLogModel.findOne(filter).sort({ createdAt: -1 }).exec();
     }

     async update(updateBidLogInput: UpdateBidLogInput): Promise<BidLog> {
          const { id, teamId, ...rest } = updateBidLogInput;
          const updateData: any = { ...rest };

          if (teamId) updateData.team = new Types.ObjectId(teamId);

          const updatedBidLog = await this.bidLogModel
               .findByIdAndUpdate(id, updateData, { new: true })
               .exec();

          if (!updatedBidLog) {
               throw new NotFoundException(`BidLog with ID ${id} not found`);
          }
          return updatedBidLog;
     }

     async addBid(bidLogId: string, teamId: string, amount: number): Promise<BidLog> {
          const bidLog = await this.bidLogModel.findById(bidLogId);
          if (!bidLog) throw new NotFoundException('BidLog not found');

          bidLog.bids.push({
               team: new Types.ObjectId(teamId) as any,
               amount,
               timestamp: new Date()
          });

          // Update current status
          bidLog.soldPrice = amount;
          bidLog.team = new Types.ObjectId(teamId) as any;
          bidLog.status = 'ONGOING';

          return bidLog.save();
     }

     async undoSold(playerId: string) {
          // Find the SOLD log for this player
          const bidLog = await this.bidLogModel.findOne({
               player: new Types.ObjectId(playerId),
               status: 'SOLD'
          } as any);

          if (bidLog) {
               bidLog.status = 'REVOKED'; // Or 'CANCELLED'
               // Optional: keep soldPrice history? 
               // User wants "undo like it never happened".
               // But keeping a trace is good. REVOKED status is clear.
               await bidLog.save();
          }
     }
}
