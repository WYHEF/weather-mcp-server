import fetch from 'node-fetch';

export interface WeatherData {
  location: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
}

export class WeatherService {
  private readonly baseUrl = 'https://api.openweathermap.org/data/2.5/weather';
  private readonly apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.OPENWEATHER_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Warning: No OpenWeather API key provided. Using demo data.');
    }
  }

  async getCurrentWeather(city: string): Promise<WeatherData> {
    if (!this.apiKey) {
      return this.getDemoWeather(city);
    }

    try {
      const url = `${this.baseUrl}?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json() as any;
      
      return {
        location: `${data.name}, ${data.sys.country}`,
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind?.speed * 3.6 || 0), // Convert m/s to km/h
        pressure: data.main.pressure
      };
    } catch (error) {
      console.error('Error fetching weather data:', error);
      return this.getDemoWeather(city);
    }
  }

  private getDemoWeather(city: string): WeatherData {
    const demoData = {
      location: city,
      temperature: 22,
      description: 'partly cloudy',
      humidity: 65,
      windSpeed: 15,
      pressure: 1013
    };
    
    console.log(`Returning demo weather data for ${city}`);
    return demoData;
  }
}