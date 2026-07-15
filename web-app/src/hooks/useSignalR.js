/**
 * PSX Trading Terminal — SignalR WebSocket Hook
 * Connects to .NET SignalR hub for real-time market data
 */

import { useEffect, useRef, useCallback } from 'react';

const SIGNALR_URL = import.meta.env.VITE_SIGNALR_URL || 'http://localhost:5000/hubs/trading';

export function useSignalR(token, handlers = {}) {
  const connectionRef = useRef(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const connect = useCallback(async () => {
    // Dynamic import to avoid SSR issues
    const { HubConnectionBuilder, LogLevel } = await import('@microsoft/signalr');

    const connection = new HubConnectionBuilder()
      .withUrl(SIGNALR_URL, token ? { accessTokenFactory: () => token } : {})
      .withAutomaticReconnect([0, 1000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    // Register event handlers
    connection.on('MarketUpdate', (data) => {
      handlersRef.current.onMarketUpdate?.(data);
    });
    connection.on('StockUpdate', (data) => {
      handlersRef.current.onStockUpdate?.(data);
    });
    connection.on('OrderBookUpdate', (data) => {
      handlersRef.current.onOrderBookUpdate?.(data);
    });
    connection.on('AISignalUpdate', (data) => {
      handlersRef.current.onAISignalUpdate?.(data);
    });
    connection.on('OrderStatusUpdate', (data) => {
      handlersRef.current.onOrderStatusUpdate?.(data);
    });

    connection.onreconnecting(() => {
      handlersRef.current.onReconnecting?.();
    });
    connection.onreconnected(() => {
      handlersRef.current.onReconnected?.();
    });
    connection.onclose(() => {
      handlersRef.current.onClose?.();
    });

    try {
      await connection.start();
      connectionRef.current = connection;
      handlersRef.current.onConnected?.();
    } catch (err) {
      console.warn('SignalR connection failed (using mock data):', err.message);
    }
  }, [token]);

  useEffect(() => {
    connect();
    return () => {
      connectionRef.current?.stop();
    };
  }, [connect]);

  const subscribeToSymbol = useCallback(async (symbol) => {
    if (connectionRef.current?.state === 'Connected') {
      await connectionRef.current.invoke('SubscribeToSymbol', symbol);
    }
  }, []);

  const requestAISignal = useCallback(async (symbol) => {
    if (connectionRef.current?.state === 'Connected') {
      await connectionRef.current.invoke('RequestAISignal', symbol);
    }
  }, []);

  return { subscribeToSymbol, requestAISignal };
}
