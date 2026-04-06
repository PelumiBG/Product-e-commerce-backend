import { Module, Global } from '@nestjs/common';
import { EventEmitter2 } from 'eventemitter2';

@Global()
@Module({
  providers: [
    {
      provide: EventEmitter2,
      useValue: new EventEmitter2(),
    },
  ],
  exports: [EventEmitter2],
})
export class SharedModule {}
