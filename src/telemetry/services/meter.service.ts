import { Injectable } from '@nestjs/common';
import { KafkaService } from '../../kafka/kafka.service';
import { MeterTelemetryDto } from '../dto/meter.dto';

@Injectable()
export class MeterService {
  constructor(private readonly kafkaService: KafkaService) {}

  async queueMeterData(data: MeterTelemetryDto) {
    await this.kafkaService.send('meter-topic', data);
  }
}
