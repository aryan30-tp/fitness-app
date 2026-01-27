import { useState, useEffect } from 'react';

// Simple offline detection hook
export function useIsOnline() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Check if device can reach the network
    const checkConnection = async () => {
      try {
        const response = await fetch('https://www.google.com', {
          method: 'HEAD',
          mode: 'no-cors',
        });
        setIsOnline(true);
      } catch (error) {
        setIsOnline(false);
      }
    };

    // Check on mount
    checkConnection();

    // Set up periodic checks (every 10 seconds)
    const interval = setInterval(checkConnection, 10000);

    return () => clearInterval(interval);
  }, []);

  return isOnline;
}
