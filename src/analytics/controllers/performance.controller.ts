import { Controller, Get, Param } from '@nestjs/common';
import { PerformanceService } from '../services/performance.service';

@Controller('performance')
export class PerformanceController {
  constructor(private readonly service: PerformanceService) {}

  @Get(':vehicleId')
  getVehiclePerformance(@Param('vehicleId') vehicleId: string) {
    return this.service.getVehiclePerformance(vehicleId);
  }
}
