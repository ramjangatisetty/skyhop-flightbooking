import { IFlightRepository } from './interfaces/flight.interface';
import { PostgresFlightRepository } from './providers/postgres.flight.repository';
import { DynamoDBFlightRepository } from './providers/dynamodb.flight.repository';

type DBProvider = 'postgres' | 'dynamodb';

export class RepositoryFactory {
  private static dbProvider: DBProvider = (process.env.DB_PROVIDER as DBProvider) || 'postgres';

  static getFlightRepository(): IFlightRepository {
    switch (this.dbProvider) {
      case 'postgres':
        return new PostgresFlightRepository();
      case 'dynamodb':
        return new DynamoDBFlightRepository();
      default:
        return new PostgresFlightRepository();
    }
  }

  static setProvider(provider: DBProvider): void {
    this.dbProvider = provider;
  }

  static getProvider(): DBProvider {
    return this.dbProvider;
  }
}
