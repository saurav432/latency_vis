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
    const distance = 6371 * c;
    return Math.max(5, distance * 0.01);
  };

  const calculateCloudLatency = (from: ExchangeServer, to: ExchangeServer) => {
    if (from.cloudProvider === to.cloudProvider) return 0;
    if (from.cloudProvider === 'AWS' && to.cloudProvider === 'GCP') return 3;
    if (from.cloudProvider === 'AWS' && to.cloudProvider === 'Azure') return 4;
    if (from.cloudProvider === 'GCP' && to.cloudProvider === 'Azure') return 3;
    return 2;
  };

  const connections = useMemo(() => {
    const connections: Array<{ fromServer: ExchangeServer; toServer: ExchangeServer; latency: number }> = [];
    const onlineExchanges = servers.filter(s => s.status !== 'offline');

    const majorExchanges = [
      'binance', 'okx', 'coinbase', 'kraken', 'deribit',
      'bybit', 'bitfinex', 'kucoin', 'huobi', 'gate-io'
    ];
    const onlineMajorExchanges = majorExchanges.filter(id =>
      onlineExchanges.some(s => s.id === id)
    );

    // Deribit-specific one-to-many
    const deribit = onlineExchanges.find(s => s.id === 'deribit');
    if (deribit) {
      onlineMajorExchanges.forEach(exchangeId => {
        if (exchangeId !== 'deribit') {
          const toServer = onlineExchanges.find(s => s.id === exchangeId);
          if (toServer) {
            const baseLatency = calculateBaseLatency(deribit, toServer);
            const cloudLatency = calculateCloudLatency(deribit, toServer);
            const totalLatency = baseLatency + cloudLatency;

            // Dedupe check
            const exists = connections.some(
              (c) => c.fromServer.id === deribit.id && c.toServer.id === toServer.id
            );
            if (!exists) {
              connections.push({ fromServer: deribit, toServer, latency: totalLatency });
            }
          }
        }
      });
    }

    // Pairwise loop – also dedupe
    for (let i = 0; i < onlineMajorExchanges.length; i++) {
      for (let j = i + 1; j < onlineMajorExchanges.length; j++) {
        const fromServer = onlineExchanges.find(s => s.id === onlineMajorExchanges[i]);
        const toServer = onlineExchanges.find(s => s.id === onlineMajorExchanges[j]);
        if (fromServer && toServer) {
          const baseLatency = calculateBaseLatency(fromServer, toServer);
          const cloudLatency = calculateCloudLatency(fromServer, toServer);
          const totalLatency = baseLatency + cloudLatency;

          const exists = connections.some(
            (c) => c.fromServer.id === fromServer.id && c.toServer.id === toServer.id
          );
          if (!exists) {
            connections.push({ fromServer, toServer, latency: totalLatency });
          }
        }
      }
    }

    return connections;
  }, [servers]);

  useEffect(() => {
    const updateLatency = () => {
      setLatencyData(prev =>
        connections.map(conn => ({
          fromServerId: conn.fromServer.id,
          toServerId: conn.toServer.id,
          latency: conn.latency + (Math.random() - 0.5) * 5,
          timestamp: Date.now()
        }))
      );
    };

    const interval = setInterval(updateLatency, 5000);
    updateLatency();
    return () => clearInterval(interval);
  }, [connections]);

  return (
    <group>
      {connections.map((conn) => {
        const live = latencyData.find(
          d => d.fromServerId === conn.fromServer.id && d.toServerId === conn.toServer.id
        );
        const latency = live?.latency || conn.latency;
        return (
          <LatencyConnection
            key={`${conn.fromServer.id}-${conn.toServer.id}`}
            fromServer={conn.fromServer}
            toServer={conn.toServer}
            latency={latency}
            isVisible={isVisible}
          />
        );
      })}
    </group>
  );
}
