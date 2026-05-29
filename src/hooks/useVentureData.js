import { useState, useEffect, useRef } from 'react';

export const useVentureData = () => {
  const [ventures, setVentures] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pulsingKeys, setPulsingKeys] = useState({});
  
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Helper to trigger pulse
  const triggerPulse = (ventureId, fieldKey) => {
    const pulseId = `${ventureId}-${fieldKey}`;
    setPulsingKeys(prev => ({ ...prev, [pulseId]: true }));
    
    // Clear pulse after 2 seconds
    setTimeout(() => {
      setPulsingKeys(prev => {
        const copy = { ...prev };
        delete copy[pulseId];
        return copy;
      });
    }, 2000);
  };

  // Compare old and new values to trigger pulse on changed fields
  const detectChangesAndPulse = (oldVenture, newVenture) => {
    if (!oldVenture) return;

    // Check overview
    if (oldVenture.overview !== newVenture.overview) {
      triggerPulse(newVenture.id, 'overview');
    }

    // Check stats
    if (oldVenture.stats && newVenture.stats) {
      newVenture.stats.forEach((newStat, index) => {
        const oldStat = oldVenture.stats[index];
        if (oldStat && oldStat.value !== newStat.value) {
          triggerPulse(newVenture.id, `stat-${newStat.label.toLowerCase().replace(/\s+/g, '')}`);
        }
      });
    }

    // Check chartData (if historical growth changed)
    if (oldVenture.chartData && newVenture.chartData) {
      const chartChanged = newVenture.chartData.some((newPt, index) => {
        const oldPt = oldVenture.chartData[index];
        return !oldPt || oldPt.value !== newPt.value || oldPt.name !== newPt.name;
      });
      if (chartChanged) {
        triggerPulse(newVenture.id, 'chart');
      }
    }
  };

  // Fetch initial data
  const fetchData = async () => {
    try {
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_BASE}/api/ventures`);
      if (!response.ok) {
        throw new Error('Failed to load venture statistics');
      }
      const data = await response.json();
      setVentures(data);
      setLoading(false);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Establish WebSocket Connection
    const connectWS = () => {
      // Determine WebSocket Protocol (ws or wss)
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const defaultWs = `${protocol}//${window.location.host}/ws`;
      const wsUrl = import.meta.env.VITE_WS_URL || defaultWs;
      
      console.log('Connecting to WebSocket:', wsUrl);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          if (message.type === 'INITIAL_STATE') {
            setVentures(message.data);
            setLoading(false);
          } else if (message.type === 'VENTURE_UPDATE') {
            const ventureId = message.ventureId;
            const updatedVenture = message.data;
            
            setVentures(prev => {
              const oldVenture = prev[ventureId];
              detectChangesAndPulse(oldVenture, updatedVenture);
              return {
                ...prev,
                [ventureId]: updatedVenture
              };
            });
          }
        } catch (err) {
          console.error('Error handling WebSocket message:', err);
        }
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected. Attempting reconnect in 3s...');
        // Auto-reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWS();
        }, 3000);
      };

      ws.onerror = (err) => {
        console.error('WebSocket encountered error:', err);
        ws.close();
      };
    };

    connectWS();

    return () => {
      if (wsRef.current) {
        wsRef.current.onclose = null; // Prevent reconnect loop on unmount
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  return { ventures, loading, error, pulsingKeys, refresh: fetchData };
};
