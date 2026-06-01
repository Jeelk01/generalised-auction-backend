import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bid, BidDocument } from './entities/bid.entity';
import { CreateBidInput } from './dto/create-bid.input';
import { UpdateBidInput } from './dto/update-bid.input';
import { PaginationInput } from 'src/common/dto/pagination.input';

@Injectable()
export class BidService implements OnModuleInit {
     constructor(@InjectModel(Bid.name) private bidModel: Model<BidDocument>) { }

     async onModuleInit() {
          const bids = await this.bidModel.find().limit(1);

          const bidsMaster = [
               { bidNo: 0, bidValue: 0 },
               { bidNo: 1, bidValue: 5 },
               { bidNo: 2, bidValue: 10 },
               { bidNo: 3, bidValue: 15 },
               { bidNo: 4, bidValue: 20 },
               { bidNo: 5, bidValue: 25 },
               { bidNo: 6, bidValue: 50 },
               { bidNo: 7, bidValue: 75 },
               { bidNo: 8, bidValue: 100 },
               { bidNo: 9, bidValue: 125 },
               { bidNo: 10, bidValue: 175 },
               { bidNo: 11, bidValue: 225 },
               { bidNo: 12, bidValue: 275 },
               { bidNo: 13, bidValue: 325 },
               { bidNo: 14, bidValue: 425 },
               { bidNo: 15, bidValue: 525 },
               { bidNo: 16, bidValue: 625 },
               { bidNo: 17, bidValue: 750 },
               { bidNo: 18, bidValue: 875 },
               { bidNo: 19, bidValue: 1000 },
               { bidNo: 20, bidValue: 1150 },
               { bidNo: 21, bidValue: 1300 },
               { bidNo: 22, bidValue: 1450 },
               { bidNo: 23, bidValue: 1600 },
               { bidNo: 24, bidValue: 1800 },
               { bidNo: 25, bidValue: 2000 },
               { bidNo: 26, bidValue: 2500 },
               { bidNo: 27, bidValue: 3125 },
               { bidNo: 28, bidValue: 3750 },
               { bidNo: 29, bidValue: 4375 },
               { bidNo: 30, bidValue: 5000 }
          ];

          if (bids.length === 0) {
               await this.bidModel.insertMany(bidsMaster);
               console.log("✅ Bid master seeded");
          } else {
               console.log("✅ Bid master already exists");
          }
     }


     async create(createBidInput: CreateBidInput): Promise<Bid> {
          const bid = new this.bidModel(createBidInput);
          return bid.save();
     }

     async findAll(paginationInput: PaginationInput) {
          const { page, limit } = paginationInput;
          const skip = (page - 1) * limit;

          const [data, totalItems] = await Promise.all([
               this.bidModel.find().skip(skip).limit(limit).exec(),
               this.bidModel.countDocuments().exec(),
          ]);

          return {
               code: 200,
               success: true,
               message: 'Bids fetched successfully',
               data,
               totalItems,
               currentPage: page,
               limit,
               totalPages: Math.ceil(totalItems / limit),
          };
     }

     async findOne(id: string): Promise<Bid> {
          const bid = await this.bidModel.findById(id).exec();
          if (!bid) {
               throw new NotFoundException(`Bid with ID ${id} not found`);
          }
          return bid;
     }

     async update(id: string, updateBidInput: UpdateBidInput): Promise<Bid> {
          const updatedBid = await this.bidModel
               .findByIdAndUpdate(id, updateBidInput, { new: true })
               .exec();

          if (!updatedBid) {
               throw new NotFoundException(`Bid with ID ${id} not found`);
          }
          return updatedBid;
     }

     async remove(id: string): Promise<Bid> {
          const deletedBid = await this.bidModel.findByIdAndDelete(id).exec();
          if (!deletedBid) {
               throw new NotFoundException(`Bid with ID ${id} not found`);
          }
          return deletedBid;
     }
}
