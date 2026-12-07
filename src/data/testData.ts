import { faker } from '@faker-js/faker';

// demo accounts that come with the app
export const users = {
  standard: { username: 'bod@example.com', password: '10203040' },
  lockedOut: { username: 'alice@example.com', password: '10203040' },
  visual: { username: 'visual@example.com', password: '10203040' },
} as const;

// prices from the app source (BaseActivity.java)
export const products = {
  backpack: { name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { name: 'Sauce Labs Bike Light', price: 9.99 },
  boltTShirt: { name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  fleeceJacket: { name: 'Sauce Labs Fleece Jacket', price: 49.99 },
  onesie: { name: 'Sauce Labs Onesie', price: 7.99 },
} as const;

export interface ShippingAddress {
  fullName: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export function buildAddress(overrides: Partial<ShippingAddress> = {}): ShippingAddress {
  return {
    fullName: faker.person.fullName(),
    address1: faker.location.streetAddress(),
    address2: faker.location.secondaryAddress(),
    city: faker.location.city(),
    state: faker.location.state(),
    zip: faker.location.zipCode('#####'),
    country: faker.location.country(),
    ...overrides,
  };
}

export interface PaymentCard {
  name: string;
  number: string;
  expiry: string;
  cvv: string;
}

// fake card - the app doesn't charge anything
export function buildCard(overrides: Partial<PaymentCard> = {}): PaymentCard {
  const year = (new Date().getFullYear() + 3) % 100;
  return {
    name: faker.person.fullName(),
    number: '4111111111111111',
    expiry: `12/${String(year).padStart(2, '0')}`,
    cvv: '123',
    ...overrides,
  };
}
