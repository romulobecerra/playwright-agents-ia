import { createRequire } from 'node:module';

const { faker } = createRequire(__filename)('@faker-js/faker') as typeof import(
  '@faker-js/faker',
  { with: { 'resolution-mode': 'import' } }
);

export class RandomDataUtil {
  static getFirstName(): string {
    return faker.person.firstName();
  }

  static getLastName(): string {
    return faker.person.lastName();
  }

  static getFullName(): string {
    return `${this.getFirstName()} ${this.getLastName()}`;
  }

  static getEmail(): string {
    const firstName = this.getFirstName();
    const lastName = this.getLastName();
    const email = faker.internet.email({
      firstName,
      lastName,
      provider: 'example.com',
    });

    return email.replace('@', `+${faker.string.uuid()}@`).toLowerCase();
  }

  static getPhoneNumber(): string {
    return faker.phone.number({ style: 'international' }).replace(/[^\d+]/g, '');
  }

  static getDateOfBirth(): string {
    return faker.date.birthdate({ min: 18, max: 65, mode: 'age' })
      .toISOString()
      .slice(0, 10);
  }

  static getAmount(min = 0.01, max = 1000): number {
    if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max < min) {
      throw new RangeError('Amount range must be positive and max must be greater than or equal to min.');
    }

    const minCents = Math.ceil(min * 100);
    const maxCents = Math.floor(max * 100);

    if (minCents > maxCents) {
      throw new RangeError('Amount range must include at least one value with two decimal places.');
    }

    return faker.number.int({ min: minCents, max: maxCents }) / 100;
  }

  static getPin(): string {
    return faker.number.int({ min: 0, max: 9999 }).toString().padStart(4, '0');
  }

  static getIncorrectPin(validPin: string): string {
    const generatedPin = faker.number.int({ min: 0, max: 9999 });
    const validPinNumber = Number(validPin);
    const incorrectPin = generatedPin === validPinNumber
      ? (generatedPin + 1) % 10000
      : generatedPin;

    return incorrectPin.toString().padStart(4, '0');
  }

  static generateRegistrationFormData(): {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    date_of_birth: string;
    pin: string;
  } {
    const first_name = this.getFirstName();
    const last_name = this.getLastName();

    return {
      first_name,
      last_name,
      email: this.getEmail(),
      phone: this.getPhoneNumber(),
      date_of_birth: this.getDateOfBirth(),
      pin: this.getPin(),
    };
  }

  static generateRegistrationAddressData(): {
    country: string;
    city: string;
    province: string;
    street: string;
  } {
    return {
      country: faker.location.country(),
      city: faker.location.city(),
      province: faker.location.state(),
      street: faker.location.street(),
    };
  }
}
