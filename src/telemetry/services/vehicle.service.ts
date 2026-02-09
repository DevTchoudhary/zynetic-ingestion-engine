import { Injectable } from '@nestjs/common';
import { KafkaService } from '../../kafka/kafka.service';
import { VehicleTelemetryDto } from '../dto/vehicle.dto';

@Injectable()
export class VehicleService {
  constructor(private readonly kafkaService: KafkaService) {}

  async queueVehicleData(data: VehicleTelemetryDto) {
    await this.kafkaService.send('vehicle-topic', data);
  }
}
