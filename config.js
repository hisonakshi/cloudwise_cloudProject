export const PARAMS = { targetUtil: 0.7, minInstances: 1, scaleDelayHours: 1 };
export const RATES = {
  vm: { Small: { price: 4, cap: 100 }, Medium: { price: 8, cap: 200 }, Large: { price: 16, cap: 400 } },
  reservedDiscount: 0.4, monthHours: 720, days: 30,
  paas: { price: 6, cap: 150 }, saasPerUser: 150,
  onprem: { capex: 240000, months: 36, upkeep: 3000, cap: 400 },
  storageGB: 2, transferGB: 5,
};
export const TEMPLATES = {
  "College ERP": [5,5,5,5,5,10,30,80,200,450,600,550,400,500,550,450,300,200,150,120,90,60,30,10],
  "Food delivery": [40,20,10,10,10,20,50,90,120,150,200,450,700,600,300,200,250,350,600,800,750,500,250,100],
};
