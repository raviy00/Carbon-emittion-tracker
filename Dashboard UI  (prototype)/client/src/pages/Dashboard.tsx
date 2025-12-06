import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Car, Leaf, Activity, MapPin, AlertTriangle, Zap } from 'lucide-react';
import { MapView } from '@/components/Map';

/**
 * Eco-Travel Dashboard: Modern Data-Driven Minimalism
 * Real-time IoT telemetry with carbon tracking and vehicle monitoring
 */

interface TelemetryData {
  speed: number;
  co2: number;
  totalCarbon: number;
  distance: number;
  status: 'Idle' | 'Optimal' | 'High Emissions';
}

interface ChartPoint {
  time: string;
  co2: number;
}

interface Position {
  lat: number;
  lng: number;
}

const INITIAL_CENTER: Position = {
  lat: 6.9271,
  lng: 79.8612
};

export default function Dashboard() {
  // Real-time telemetry state
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    speed: 0,
    co2: 400,
    totalCarbon: 0.0,
    distance: 0,
    status: 'Idle'
  });

  // Map path tracking
  const [path, setPath] = useState<Position[]>([INITIAL_CENTER]);
  
  // Chart data for emission trends
  const [chartData, setChartData] = useState<ChartPoint[]>([]);

  // Current vehicle position
  const [currentPos, setCurrentPos] = useState<Position>(INITIAL_CENTER);

  // Simulation effect - generates realistic telemetry data
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate speed variation (20-60 km/h)
      const newSpeed = Math.floor(Math.random() * (60 - 20 + 1) + 20);
      
      // Simulate CO2 levels (400-1200 ppm)
      const newCo2 = Math.floor(Math.random() * (1200 - 400 + 1) + 400);
      
      // Simulate vehicle movement (North-East direction)
      setCurrentPos(prev => {
        const newLat = prev.lat + 0.0001;
        const newLng = prev.lng + 0.0001;
        const newPos = { lat: newLat, lng: newLng };
        
        // Add to path history
        setPath(prevPath => [...prevPath, newPos]);
        return newPos;
      });

      // Update telemetry data
      setTelemetry(prev => ({
        speed: newSpeed,
        co2: newCo2,
        totalCarbon: prev.totalCarbon + (newSpeed * 0.0001),
        distance: prev.distance + 0.1,
        status: newCo2 > 1000 ? 'High Emissions' : 'Optimal'
      }));

      // Update chart with new CO2 reading
      setChartData(prev => {
        const newPoint: ChartPoint = { 
          time: new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
          }), 
          co2: newCo2 
        };
        const newData = [...prev, newPoint];
        // Keep only last 20 points for performance
        if (newData.length > 20) newData.shift();
        return newData;
      });

    }, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <header className="border-b border-border bg-card shadow-sm">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Eco-Travel Monitor</h1>
              <p className="text-muted-foreground mt-1">Live IoT Telemetry & Carbon Tracking</p>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-accent text-accent-foreground rounded-lg font-semibold">
              <Zap className="w-5 h-5" />
              <span>Device Status: ONLINE</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          
          {/* Total Carbon Footprint Card */}
          <div className="metric-card">
            <div className="flex items-start justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">Total Footprint</span>
              <Leaf className="w-5 h-5 text-accent" />
            </div>
            <div className="metric-value">{telemetry.totalCarbon.toFixed(3)}</div>
            <p className="text-sm text-muted-foreground mt-2">kg CO₂ equivalent</p>
            <p className="text-xs text-accent mt-1">+0.012 kg (Last min)</p>
          </div>

          {/* Current Speed Card */}
          <div className="metric-card">
            <div className="flex items-start justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">Current Speed</span>
              <Car className="w-5 h-5 text-primary" />
            </div>
            <div className="metric-value">{telemetry.speed}</div>
            <p className="text-sm text-muted-foreground mt-2">km/h</p>
            <p className="text-xs text-muted-foreground mt-1">Avg: 45 km/h</p>
          </div>

          {/* CO2 Level Card */}
          <div className="metric-card">
            <div className="flex items-start justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">Vehicle CO₂ Level</span>
              <Activity className={`w-5 h-5 ${telemetry.co2 > 1000 ? 'text-destructive' : 'text-accent'}`} />
            </div>
            <div className={`metric-value ${telemetry.co2 > 1000 ? 'alert-high' : 'alert-optimal'}`}>
              {telemetry.co2}
            </div>
            <p className="text-sm text-muted-foreground mt-2">ppm</p>
            <p className={`text-xs mt-1 font-medium ${telemetry.co2 > 1000 ? 'text-destructive' : 'text-accent'}`}>
              {telemetry.status}
            </p>
          </div>

          {/* Distance Traveled Card */}
          <div className="metric-card">
            <div className="flex items-start justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">Distance Traveled</span>
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <div className="metric-value">{telemetry.distance.toFixed(1)}</div>
            <p className="text-sm text-muted-foreground mt-2">km</p>
            <p className="text-xs text-muted-foreground mt-1">Route: Colombo - Kandy</p>
          </div>
        </div>

        {/* Map and Chart Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Google Map */}
          <div className="lg:col-span-2 metric-card p-0 overflow-hidden">
            <MapView 
              initialCenter={currentPos}
              initialZoom={15}
              className="h-96"
            />
          </div>

          {/* Emission Trend Chart */}
          <div className="metric-card">
            <h3 className="text-base font-semibold text-foreground mb-4">Emission Intensity Trend</h3>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    interval={Math.max(0, Math.floor(chartData.length / 5))}
                  />
                  <YAxis 
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: '0.5rem'
                    }}
                    labelStyle={{ color: 'var(--foreground)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="co2" 
                    stroke="var(--accent)" 
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Alert Section */}
        {telemetry.co2 > 1000 && (
          <div className="mt-8 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-destructive">High Emissions Alert</h4>
              <p className="text-sm text-destructive/80 mt-1">
                Current CO₂ levels exceed optimal range. Consider reducing speed or checking vehicle emissions system.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
