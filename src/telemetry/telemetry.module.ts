import { Module } from '@nestjs/common';
import { MeterController } from './controllers/meter.controller';
import { VehicleController } from './controllers/vehicle.controller';
import { MeterService } from './services/meter.service';
import { VehicleService } from './services/vehicle.service';
import { KafkaModule } from '../kafka/kafka.module';

@Module({
  imports: [KafkaModule],
  controllers: [MeterController, VehicleController],
  providers: [MeterService, VehicleService],
})
export class TelemetryModule {}
