import dotenv from 'dotenv';

export class Helper {
  static getLoginDetails(role: 'customer' | 'admin' | 'cashier' | 'manager'): {
    accountNumber: string;
    pin: string;
  } {
    dotenv.config();

    const accountVariable = `ANGELFIRE_${role.toUpperCase()}_ACCOUNT_NUMBER`;
    const pinVariable = `ANGELFIRE_${role.toUpperCase()}_PIN`;

    const accountNumber = process.env[accountVariable];
    const pin = process.env[pinVariable];

    if (!accountNumber?.trim()) {
      throw new Error(`Missing required environment variable: ${accountVariable}`);
    }

    if (!pin?.trim()) {
      throw new Error(`Missing required environment variable: ${pinVariable}`);
    }

    return {
      accountNumber: accountNumber.trim(),
      pin: pin.trim(),
    };
  }

  static replaceRouteParams(
    route: string,
    params: Record<string, string | number> = {},
  ): string {
    return route.replace(/:([A-Za-z][A-Za-z0-9_]*)/g, (_match, name: string) => {
      if (!Object.prototype.hasOwnProperty.call(params, name)) {
        throw new Error(`Missing required route parameter: ${name}`);
      }

      return encodeURIComponent(String(params[name]));
    });
  }
}
