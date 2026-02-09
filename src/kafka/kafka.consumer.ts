import { Injectable, OnModuleInit } from '@nestjs/common';
import { Kafka } from 'kafkajs';
import { DataSource } from 'typeorm';

@Injectable()
export class KafkaConsumer implements OnModuleInit {
  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    const kafka = new Kafka({
      brokers: [process.env.KAFKA_BROKER as string],
    });

    const consumer = kafka.consumer({ groupId: 'telemetry-group' });

    await consumer.connect();
    await consumer.subscribe({ topic: 'meter-topic' });
    await consumer.subscribe({ topic: 'vehicle-topic' });

    console.log('⏳ Waiting for Kafka messages...');

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        if (!message.value) return;

        const raw = message.value.toString();
        console.log('\n📥 MESSAGE FROM KAFKA');
        console.log('TOPIC:', topic);
        console.log('DATA:', raw);

        const data = JSON.parse(raw);

        if (topic === 'meter-topic') {
          await this.handleMeter(data);
        }

        if (topic === 'vehicle-topic') {
          await this.handleVehicle(data);
        }
      },
    });

    console.log('✅ Kafka consumer started');
  }

  private async handleMeter(d: any) {
    console.log('📝 Writing METER to DB');

    await this.dataSource.query(
      // cold storage because if we want audit , analytics or history this will not be updated!!
      `
      INSERT INTO meter_history
      (meter_id, kwh_consumed_ac, voltage, timestamp)
      VALUES ($1,$2,$3,$4)
      `,
      [d.meterId, d.kwhConsumedAc, d.voltage, d.timestamp],
    );

    await this.dataSource.query(
      // Upsert : hot storage if no id then insert if already available then update!! becuase dashboard need the latest Voltage so maintain the lastest state here !!
      `
      INSERT INTO live_meter
      (meter_id, kwh_consumed_ac, voltage, updated_at)
      VALUES ($1,$2,$3,NOW())
      ON CONFLICT (meter_id)
      DO UPDATE SET
        kwh_consumed_ac=$2,
        voltage=$3,
        updated_at=NOW()
      `,
      [d.meterId, d.kwhConsumedAc, d.voltage],
    );
  }

  private async handleVehicle(d: any) {
    console.log('📝 Writing VEHICLE to DB');

    await this.dataSource.query(
      `
      INSERT INTO vehicle_history
      (vehicle_id, soc, kwh_delivered_dc, battery_temp, timestamp)
      VALUES ($1,$2,$3,$4,$5)
      `,
      [d.vehicleId, d.soc, d.kwhDeliveredDc, d.batteryTemp, d.timestamp],
    );

    await this.dataSource.query(
      `
      INSERT INTO live_vehicle
      (vehicle_id, soc, kwh_delivered_dc, battery_temp, updated_at)
      VALUES ($1,$2,$3,$4,NOW())
      ON CONFLICT (vehicle_id)
      DO UPDATE SET
        soc=$2,
        kwh_delivered_dc=$3,
        battery_temp=$4,
        updated_at=NOW()
      `,
      [d.vehicleId, d.soc, d.kwhDeliveredDc, d.batteryTemp],
    );
  }
}
