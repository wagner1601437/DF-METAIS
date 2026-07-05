export interface MeterCalculator {
  pricePerMeter: number;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  imageUrl: string;
  priceCortineiro: number;
  priceConsumidor: number;
  priceCortineiroUnit?: string;
  priceConsumidorUnit?: string;
  meterCalculator?: MeterCalculator;
  available: boolean;
}
