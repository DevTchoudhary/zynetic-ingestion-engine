import { Body, Controller, Post } from '@nestjs/common';
import { MeterService } from '../services/meter.service';
import { MeterTelemetryDto } from '../dto/meter.dto';

@Controller('telemetry/meter')
export class MeterController {
  constructor(private readonly meterService: MeterService) {}

  @Post()
  async receive(@Body() data: MeterTelemetryDto) {
    await this.meterService.queueMeterData(data);
    return { message: 'Meter data queued' };
  }
}
