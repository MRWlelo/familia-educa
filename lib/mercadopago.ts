import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN as string,
});

export const preferenceClient = new Preference(client);
export const paymentClient = new Payment(client);

export const PRECO_CONSULTA = Number(process.env.PRECO_CONSULTA ?? '3.00');
