import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RedisService } from '../../redis/redis.module';

@Injectable()
export class PerformanceService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly redisService: RedisService,
  ) {}

  async getVehiclePerformance(vehicleId: string) {
    const cacheKey = `perf:${vehicleId}`;  //unique cache key for every vehicle

    const cached = await this.redisService.get(cacheKey); // analytical query must not scan millions of rows
    if (cached) {
      return JSON.parse(cached);
    }

    const result = await this.dataSource.query(
      //avoided raw query for better and effeciency , for date_trunc func, for the right use of index, for faster aggregation
      `
      SELECT
        SUM(v.kwh_delivered_dc) as total_dc,  
        SUM(m.kwh_consumed_ac) as total_ac,
        AVG(v.battery_temp) as avg_temp
      FROM vehicle_history v
      JOIN meter_history m
        ON date_trunc('minute', v.timestamp) =
           date_trunc('minute', m.timestamp)
      WHERE v.vehicle_id=$1
        AND v.timestamp > NOW() - INTERVAL '24 HOURS'
    `,
      [vehicleId],
    );

    if (!result[0] || !result[0].total_ac) {
      return { message: 'No data found for last 24 hours' };
    }

    const efficiency =
      Number(result[0].total_dc) / Number(result[0].total_ac);

    const response = {
      totalDc: result[0].total_dc,
      totalAc: result[0].total_ac,
      averageBatteryTemp: result[0].avg_temp,
      efficiency,
    };

    await this.redisService.set(cacheKey, JSON.stringify(response), 300);

    return response;
  }
}
