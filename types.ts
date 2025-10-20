
export interface OilRig {
  lat: number;
  lon: number;
  name: string;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    tension: number;
    pointRadius: number;
    pointBackgroundColor: string;
    fill: boolean;
  }[];
}

export interface RiskState {
  level: string;
  className: string;
}

export interface OpecData {
  target: number;
  actual: number;
  decision: string;
}

export interface CrudePriceData {
  priceInr: number;
  changePercent: number;
  usdInrRate: number;
  lastUpdated: string;
}

export interface SentimentData {
  level: string;
  className: string;
  iconPath: string;
}

export interface WeatherData {
  temperature: number;
  windSpeed: number;
  precipitationIntensity: number;
  visibility: number;
}
