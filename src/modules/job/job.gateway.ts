import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/jobs' })
export class JobGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {

    const userId = client.handshake.query?.userId as string;
    if (userId) {
      client.join(`hr-${userId}`);
    }
  }

  handleDisconnect(client: Socket) {
    client.disconnect();
  }


  notifyHR(hrUserId: string, payload: { jobId: string; applicantName: string; jobTitle: string }) {
    this.server.to(`hr-${hrUserId}`).emit('new-application', payload);
  }
}
