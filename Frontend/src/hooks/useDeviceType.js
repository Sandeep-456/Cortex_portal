import { useState, useEffect } from 'react';

const useDeviceType = () => {
  const [deviceType, setDeviceType] = useState('desktop');

  useEffect(() => {
    const getDeviceType = () => {
      const userAgent = navigator.userAgent;

      // 1. Standard check for mobile user agents (covers most phones)
      const isMobileUA = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
      if (isMobileUA) {
        return 'mobile';
      }

      // 2. Specific check for iPad, which often mimics a Mac desktop.
      // An iPad in "Desktop View" will report as "Macintosh" but will have touch capabilities.
      // A Mac computer does not have `maxTouchPoints > 0`.
      const isIPad = /Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 0;
      if (isIPad) {
        return 'mobile';
      }

      // If neither of the above, assume it's a desktop.
      // This correctly handles touch-screen Windows laptops, which are not 'Macintosh'
      // and do not have a mobile UA.
      return 'desktop';
    };

    setDeviceType(getDeviceType());
    
  }, []);

  return deviceType;
};

export default useDeviceType;
