import {
     WebSocketGateway,
     WebSocketServer,
     OnGatewayInit,
     OnGatewayConnection,
     OnGatewayDisconnect,
     SubscribeMessage,
     MessageBody,
     ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { AuctionService } from './auction/auction.service';
import { TeamService } from './team/team.service';

interface ConnectedTeam {
     socketId: string;
     teamId: string;
     name: string;
     url?: string;
     balance?: number;
}

@WebSocketGateway({
     cors: {
          origin: '*',
     },
})
export class AppGateway
     implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {

     @WebSocketServer() server: Server;
     private logger: Logger = new Logger('AppGateway');

     // Keep track of connections locally
     private totalConnected: number = 0;

     // teamId -> ConnectedTeam
     private connectedTeams: Map<string, ConnectedTeam> = new Map();

     constructor(
          private readonly auctionService: AuctionService,
          private readonly teamService: TeamService
     ) { }

     afterInit(server: Server) {
          this.logger.log('WebSocket Gateway Initialized');
     }

     async handleConnection(client: Socket, ...args: any[]) {
          this.totalConnected++;
          this.logger.log(`Client connected: ${client.id}. Total: ${this.totalConnected}`);
          await this.auctionService.setTotalConnected(this.totalConnected);
          this.emitFullState();

          // Send initial meta (Bid Master) to new client
          client.emit('bidMaster', this.auctionService.getBidMaster());
     }

     async handleDisconnect(client: Socket) {
          this.totalConnected--;
          this.logger.log(`Client disconnected: ${client.id}. Total: ${this.totalConnected}`);

          // Cleanup team connection if exists
          let disconnectedTeamId: string | null = null;
          for (const [teamId, data] of this.connectedTeams.entries()) {
               if (data.socketId === client.id) {
                    this.connectedTeams.delete(teamId);
                    disconnectedTeamId = teamId;
                    this.logger.log(`Team ${teamId} disconnected`);
                    break;
               }
          }

          await this.auctionService.setTotalConnected(this.totalConnected);
          this.emitFullState();
          if (disconnectedTeamId) {
               this.broadcastConnectedTeams();
          }
     }

     @SubscribeMessage('joinHandleAuctionRoom')
     handleJoinAdminRoom(client: Socket): void {
          client.join('auction_admin');
          this.logger.log(`Client ${client.id} joined auction_admin`);
          client.emit('joinedRoom', 'auction_admin');

          // Send connected teams specifically to admin
          this.emitConnectedTeamsTo(client);
     }

     @SubscribeMessage('joinBiddingRoom')
     async handleJoinBiddingRoom(@MessageBody() payload: any, @ConnectedSocket() client: Socket): Promise<void> {
          const { teamId, password } = payload;

          if (!teamId || !password) {
               client.emit('error', 'Authentication required');
               return;
          }

          const isValid = await this.teamService.verifyPassword(teamId, password);
          if (!isValid) {
               client.emit('error', 'Invalid password');
               return;
          }

          // Single Session Enforcement
          const existing = this.connectedTeams.get(teamId);
          if (existing && existing.socketId !== client.id) {
               const oldSocket = this.server.sockets.sockets.get(existing.socketId);
               if (oldSocket) {
                    oldSocket.emit('error', 'New login detected from another device');
                    oldSocket.disconnect(true);
               }
               this.logger.log(`Kicked old session for team ${teamId}`);
          }

          // Fetch fresh details
          const team = await this.teamService.findOne(teamId);

          this.connectedTeams.set(teamId, {
               socketId: client.id,
               teamId: team._id.toString(),
               name: team.name,
               url: team.url,
               balance: team.purse // Initial balance
          });

          client.join('bidding_team');
          this.logger.log(`Team ${team.name} (${teamId}) joined bidding_team`);
          client.emit('joinedRoom', 'bidding_team');
          client.emit('authSuccess', { teamId });

          // Send BidMaster
          client.emit('bidMaster', this.auctionService.getBidMaster());

          this.broadcastConnectedTeams();
     }

     // --- Admin Meta Update ---
     @SubscribeMessage('updateMeta')
     async handleUpdateMeta(client: Socket): Promise<void> {
          // 1. Refresh Bid Master from DB
          await this.auctionService.reloadBidMaster();

          const updates: Promise<void>[] = [];
          for (const [teamId, data] of this.connectedTeams.entries()) {
               updates.push((async () => {
                    try {
                         const team = await this.teamService.findOne(teamId);
                         // Update the map
                         this.connectedTeams.set(teamId, {
                              ...data,
                              name: team.name,
                              url: team.url,
                              balance: team.purse
                         });
                    } catch (e) {
                         this.logger.warn(`Failed to update meta for team ${teamId}`);
                    }
               })());
          }
          await Promise.all(updates);

          this.logger.log('Meta Refreshed by Admin');

          // 2. Broadcast updates
          this.broadcastConnectedTeams();
          this.server.emit('bidMaster', this.auctionService.getBidMaster()); // Resend in case generated changed

          // Also refresh main state to ensure isBiddingEnabled etc are consistent
          await this.emitFullState();

          client.emit('success', 'Meta updated successfully');
     }

     private broadcastConnectedTeams() {
          const teamsList = Array.from(this.connectedTeams.values());
          this.server.to('auction_admin').emit('connectedTeamsUpdate', teamsList);
     }

     private emitConnectedTeamsTo(client: Socket) {
          const teamsList = Array.from(this.connectedTeams.values());
          client.emit('connectedTeamsUpdate', teamsList);
     }

     // --- Admin Controls ---

     @SubscribeMessage('toggleAuctionLive')
     async handleToggleAuctionLive(client: Socket): Promise<void> {
          const stats = await this.auctionService.getAuctionStats();
          if (stats.isAuctionLive) {
               await this.auctionService.stopAuction();
          } else {
               await this.auctionService.startAuction();
          }
          this.emitFullState();
     }

     @SubscribeMessage('toggleBidding')
     async handleToggleBidding(client: Socket): Promise<void> {
          const stats = await this.auctionService.getAuctionStats();
          if (!stats.isBiddingEnabled) {
               await this.auctionService.startBidding();
          } else {
               await this.auctionService.stopBidding();
          }
          this.emitFullState();
     }

     @SubscribeMessage('loadNextPlayer')
     async handleLoadNextPlayer(client: Socket): Promise<void> {
          const player = await this.auctionService.loadNextPlayer();
          this.server.emit('auctionStatus', {
               currentPlayer: player,
               currentBid: player ? player.basePrice : 0
          });
          this.emitFullState();
     }

     @SubscribeMessage('soldPlayer')
     async handleSoldPlayer(client: Socket): Promise<void> {
          try {
               const result = await this.auctionService.sellPlayer();
               this.server.emit('playerSold', result);
               this.server.emit('auctionStatus', { currentPlayer: null, currentBid: 0 });
               this.emitFullState();
          } catch (e) {
               client.emit('error', e.message);
          }
     }

     @SubscribeMessage('unsoldPlayer')
     async handleUnsoldPlayer(client: Socket): Promise<void> {
          try {
               await this.auctionService.markUnsold();
               this.server.emit('playerUnsold', {});
               this.server.emit('auctionStatus', { currentPlayer: null, currentBid: 0 });
               this.emitFullState();
          } catch (e) {
               client.emit('error', e.message);
          }
     }

     @SubscribeMessage('revokeBid')
     async handleRevokeBid(@ConnectedSocket() client: Socket): Promise<void> {
          await this.auctionService.revokeLastBid();
          this.emitFullState();
     }


     // --- Bidding ---

     @SubscribeMessage('placeBid')
     async handleBid(@MessageBody() payload: any, @ConnectedSocket() client: Socket): Promise<void> {
          try {
               const { teamId, amount } = payload;
               const result = await this.auctionService.placeBid(teamId, amount);

               this.server.emit('bidPlaced', result);
               this.server.emit('bidUpdate', {
                    amount: result.amount,
                    teamId: result.teamId,
                    teamName: result.teamName,
                    bidCount: result.bidCount,
                    nextBid: result.nextBid
               });

               // Also update global state (current bid changed)
               this.emitFullState();

          } catch (e) {
               // Send error only to sender
               client.emit('error', e.message);
               this.logger.warn(`Bid failed: ${e.message}`);
          }
     }

     private async emitFullState() {
          const stats = await this.auctionService.getAuctionStats();
          const bidState = await this.auctionService.getCurrentBidState();
          const player = await this.auctionService.getCurrentPlayer();

          this.server.emit('auctionStats', stats);
          this.server.emit('auctionStatus', {
               currentPlayer: player,
               currentBid: bidState.currentBid,
               currentBidder: bidState.currentBidder,
               bidCount: bidState.bidCount,
               nextBid: bidState.nextBid
          });
     }
}
