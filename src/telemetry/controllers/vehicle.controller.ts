import { Body, Controller, Post } from '@nestjs/common';
import { VehicleService } from '../services/vehicle.service';
import { VehicleTelemetryDto } from '../dto/vehicle.dto';

@Controller('telemetry/vehicle')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Post()
  async receive(@Body() data: VehicleTelemetryDto) {
    await this.vehicleService.queueVehicleData(data);
    return { message: 'Vehicle data queued' };
  }
}
