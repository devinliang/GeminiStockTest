
export interface StockData {
  code: string;
  name: string;
  volume: string;
  value: string;
  price: string;
  change: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface SearchResult {
  markdown: string;
  sources: GroundingSource[];
}
