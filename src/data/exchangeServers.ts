export interface ExchangeServer {
  id: string;
  name: string;
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  type: 'exchange' | 'data-center' | 'trading-desk';
  cloudProvider: 'AWS' | 'GCP' | 'Azure' | 'Other';
  region: string;
  latency?: number;
  status: 'online' | 'offline' | 'maintenance';
  description?: string;
}

export const exchangeServers: ExchangeServer[] = [
  // Major Cryptocurrency Exchanges
  {
    id: 'binance',
    name: 'Binance',
    location: 'Singapore',
    coordinates: { lat: 1.3521, lng: 103.8198 },
    type: 'exchange',
    cloudProvider: 'AWS',
    region: 'ap-southeast-1',
    latency: 15,
    status: 'online',
    description: 'World\'s largest cryptocurrency exchange by volume'
  },
  {
    id: 'okx',
    name: 'OKX',
    location: 'Hong Kong',
    coordinates: { lat: 22.3193, lng: 114.1694 },
    type: 'exchange',
    cloudProvider: 'AWS',
    region: 'ap-east-1',
    latency: 18,
    status: 'maintenance',
    description: 'Leading cryptocurrency exchange and DeFi platform - Currently under maintenance'
  },
  {
    id: 'bybit',
    name: 'Bybit',
    location: 'Singapore',
    coordinates: { lat: 1.3521, lng: 103.8198 },
    type: 'exchange',
    cloudProvider: 'GCP',
    region: 'asia-southeast1',
    latency: 16,
    status: 'online',
    description: 'Fast-growing cryptocurrency derivatives exchange'
  },
  {
    id: 'deribit',
    name: 'Deribit',
    location: 'Amsterdam',
    coordinates: { lat: 52.3676, lng: 4.9041 },
    type: 'exchange',
    cloudProvider: 'AWS',
    region: 'eu-west-1',
    latency: 25,
    status: 'online',
    description: 'Leading cryptocurrency options and futures exchange'
  },
  {
    id: 'coinbase',
    name: 'Coinbase',
    location: 'San Francisco',
    coordinates: { lat: 37.7749, lng: -122.4194 },
    type: 'exchange',
    cloudProvider: 'AWS',
    region: 'us-west-2',
    latency: 8,
    status: 'online',
    description: 'Major US-based cryptocurrency exchange'
  },
  {
    id: 'kraken',
    name: 'Kraken',
    location: 'San Francisco',
    coordinates: { lat: 37.7749, lng: -122.4194 },
    type: 'exchange',
    cloudProvider: 'GCP',
    region: 'us-west1',
    latency: 7,
    status: 'online',
    description: 'Established cryptocurrency exchange with strong security'
  },
  {
    id: 'bitfinex',
    name: 'Bitfinex',
    location: 'Hong Kong',
    coordinates: { lat: 22.3193, lng: 114.1694 },
    type: 'exchange',
    cloudProvider: 'Azure',
    region: 'eastasia',
    latency: 20,
    status: 'offline',
    description: 'Advanced cryptocurrency trading platform - Currently offline'
  },
  {
    id: 'kucoin',
    name: 'KuCoin',
    location: 'Singapore',
    coordinates: { lat: 1.3521, lng: 103.8198 },
    type: 'exchange',
    cloudProvider: 'AWS',
    region: 'ap-southeast-1',
    latency: 17,
    status: 'online',
    description: 'Global cryptocurrency exchange with wide token selection'
  },
  {
    id: 'huobi',
    name: 'Huobi',
    location: 'Singapore',
    coordinates: { lat: 1.3521, lng: 103.8198 },
    type: 'exchange',
    cloudProvider: 'GCP',
    region: 'asia-southeast1',
    latency: 16,
    status: 'online',
    description: 'Major Asian cryptocurrency exchange'
  },
  {
    id: 'gate-io',
    name: 'Gate.io',
    location: 'Hong Kong',
    coordinates: { lat: 22.3193, lng: 114.1694 },
    type: 'exchange',
    cloudProvider: 'AWS',
    region: 'ap-east-1',
    latency: 19,
    status: 'online',
    description: 'Cryptocurrency exchange with extensive altcoin listings'
  },
  {
    id: 'mexc',
    name: 'MEXC',
    location: 'Singapore',
    coordinates: { lat: 1.3521, lng: 103.8198 },
    type: 'exchange',
    cloudProvider: 'Azure',
    region: 'southeastasia',
    latency: 18,
    status: 'online',
    description: 'Global cryptocurrency exchange with innovative features'
  },
  {
    id: 'bitget',
    name: 'Bitget',
    location: 'Singapore',
    coordinates: { lat: 1.3521, lng: 103.8198 },
    type: 'exchange',
    cloudProvider: 'AWS',
    region: 'ap-southeast-1',
    latency: 16,
    status: 'online',
    description: 'Leading cryptocurrency derivatives exchange'
  }
]; 