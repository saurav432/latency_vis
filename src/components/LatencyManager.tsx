'use client'
import { useState, useEffect, useMemo } from 'react';
import { LatencyConnection } from './LatencyConnection';
import { ExchangeServer } from '@/data/exchangeServers';

interface LatencyData {
  fromServerId: string;
  toServerId: string;
  latency: number;
  timestamp: number;
}

interface LatencyManagerProps {
  servers: ExchangeServer[];
  isVisible: boolean;
}

export function LatencyManager({ servers, isVisible }: LatencyManagerProps) {
  const [latencyData, setLatencyData] = useState<LatencyData[]>([]);

  // Calculate base latency based on geographical distance
  const calculateBaseLatency = (from: ExchangeServer, to: ExchangeServer) => {
    const lat1 = from.coordinates.lat * Math.PI / 180;
    const lng1 = from.coordinates.lng * Math.PI / 180;
    const lat2 = to.coordinates.lat * Math.PI / 180;
    const lng2 = to.coordinates.lng * Math.PI / 180;
    
    const dLat = lat2 - lat1;
    const dLng = lng2 - lng1;
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1) * Math.cos(lat2) * 
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = 6371 * c; // Earth radius in km
    
    // Base latency: 1ms per 100km + 5ms base
    return Math.max(5, distance * 0.01);
  };

  // Calculate additional latency based on cloud provider differences
  const calculateCloudLatency = (from: ExchangeServer, to: ExchangeServer) => {
    if (from.cloudProvider === to.cloudProvider) {
      return 0; // Same cloud provider
    }
    
    // Different cloud providers add latency
    if (from.cloudProvider === 'AWS' && to.cloudProvider === 'GCP') return 3;
    if (from.cloudProvider === 'AWS' && to.cloudProvider === 'Azure') return 4;
    if (from.cloudProvider === 'GCP' && to.cloudProvider === 'Azure') return 3;
    
    return 2; // Default cross-cloud latency
  };

  // Generate connections between servers
  const connections = useMemo(() => {
    const connections: Array<{
      fromServer: ExchangeServer;
      toServer: ExchangeServer;
      latency: number;
    }> = [];

    // Filter out offline exchanges
    const onlineExchanges = servers.filter(server => server.status !== 'offline');
    
    // Create connections between major exchanges - expanded list
    const majorExchanges = [
      'binance', 'okx', 'coinbase', 'kraken', 'deribit', 
      'bybit', 'bitfinex', 'kucoin', 'huobi', 'gate-io'
    ];
    
    // Filter major exchanges to only include online ones
    const onlineMajorExchanges = majorExchanges.filter(exchangeId => 
      onlineExchanges.some(server => server.id === exchangeId)
    );
    
    console.log('Creating connections between exchanges:', onlineMajorExchanges);
    console.log('Available online servers:', onlineExchanges.map(s => `${s.name} (${s.status})`));
    
    // Create connections from Deribit to all other online major exchanges
    const deribit = onlineExchanges.find(s => s.id === 'deribit');
    if (deribit) {
      onlineMajorExchanges.forEach(exchangeId => {
        if (exchangeId !== 'deribit') {
          const toServer = onlineExchanges.find(s => s.id === exchangeId);
          if (toServer) {
            const baseLatency = calculateBaseLatency(deribit, toServer);
            const cloudLatency = calculateCloudLatency(deribit, toServer);
            const totalLatency = baseLatency + cloudLatency;
            
            console.log(`Deribit connection: ${deribit.name} -> ${toServer.name}, Latency: ${totalLatency}ms`);
            
            connections.push({
              fromServer: deribit,
              toServer: toServer,
              latency: totalLatency
            });
          }
        }
      });
    }
    
    // Create additional connections between other online major exchanges
    for (let i = 0; i < onlineMajorExchanges.length; i++) {
      for (let j = i + 1; j < onlineMajorExchanges.length; j++) {
        const fromServer = onlineExchanges.find(s => s.id === onlineMajorExchanges[i]);
        const toServer = onlineExchanges.find(s => s.id === onlineMajorExchanges[j]);
        
        if (fromServer && toServer) {
          // Calculate simulated latency based on distance and cloud provider
          const baseLatency = calculateBaseLatency(fromServer, toServer);
          const cloudLatency = calculateCloudLatency(fromServer, toServer);
          const totalLatency = baseLatency + cloudLatency;
          
          console.log(`Connection: ${fromServer.name} -> ${toServer.name}, Latency: ${totalLatency}ms`);
          
          connections.push({
            fromServer,
            toServer,
            latency: totalLatency
          });
        }
      }
    }

    console.log('Total connections created:', connections.length);
    return connections;
  }, [servers]);

  // Simulate real-time latency updates
  useEffect(() => {
    const updateLatency = () => {
      setLatencyData(prev => 
        connections.map(conn => ({
          fromServerId: conn.fromServer.id,
          toServerId: conn.toServer.id,
          latency: conn.latency + (Math.random() - 0.5) * 5, // Back to original variation
          timestamp: Date.now()
        }))
      );
    };

    // Update every 5 seconds
    const interval = setInterval(updateLatency, 5000);
    updateLatency(); // Initial update

    return () => clearInterval(interval);
  }, [connections]);

  return (
    <group>
      {connections.map((connection, index) => {
        const latencyInfo = latencyData.find(
          data => data.fromServerId === connection.fromServer.id && 
                  data.toServerId === connection.toServer.id
        );
        
        const currentLatency = latencyInfo?.latency || connection.latency;
        
        return (
          <LatencyConnection
            key={`${connection.fromServer.id}-${connection.toServer.id}`}
            fromServer={connection.fromServer}
            toServer={connection.toServer}
            latency={currentLatency}
            isVisible={isVisible}
          />
        );
      })}
    </group>
  );
} 