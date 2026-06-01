
import { registerEnumType } from '@nestjs/graphql';

export enum Role {
     ADMIN = 'ADMIN',
     TEAM = 'TEAM',
     USER = 'USER',
}

registerEnumType(Role, {
     name: 'Role',
});
