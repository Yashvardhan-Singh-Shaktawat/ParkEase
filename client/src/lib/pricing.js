export const VEHICLE_MULTIPLIER = {
  bike: 0.5,
  car: 1,
  suv: 1.25,
  ev: 1,
};

export const SERVICE_FEE = 10;

export function calculateCharge({
  ratePerHour,
  dailyCap,
  vehicleType = 'car',
  hours = 2,
  predictedOccupancy = 0.5,
}) {
  const mult = VEHICLE_MULTIPLIER[vehicleType] ?? 1;
  const base = ratePerHour * mult * hours;
  const peakSurcharge = predictedOccupancy >= 0.8 ? base * 0.25 : 0;
  const subtotal = Math.min(base + peakSurcharge, dailyCap * mult);
  const total = Math.round(subtotal + SERVICE_FEE);

  return {
    base: Math.round(base),
    peakSurcharge: Math.round(peakSurcharge),
    serviceFee: SERVICE_FEE,
    total,
  };
}

