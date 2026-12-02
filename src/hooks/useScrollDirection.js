import { useState, useEffect, useRef } from 'react';

export function useScrollDirection({ threshold = 12, topOffset = 60, isLocked = false } = {}) {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const tickingRef = useRef(false);

  useEffect(() => {
    if (isLocked) {
      setIsVisible(true);
      return;
    }

    lastScrollYRef.current = window.scrollY || 0;

    const updateScrollDirection = () => {
      const currentScrollY = window.scrollY || 0;
      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;

      // Guard against iOS Safari overscroll bounce
      if (currentScrollY < 0 || (maxScrollY > 0 && currentScrollY > maxScrollY)) {
        tickingRef.current = false;
        return;
      }

      if (currentScrollY <= topOffset) {
        setIsVisible(true);
        lastScrollYRef.current = currentScrollY;
        tickingRef.current = false;
        return;
      }

      const diff = currentScrollY - lastScrollYRef.current;
      if (Math.abs(diff) >= threshold) {
        setIsVisible(diff < 0);
        lastScrollYRef.current = currentScrollY;
      }

      tickingRef.current = false;
    };

    const onScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        window.requestAnimationFrame(updateScrollDirection);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold, topOffset, isLocked]);

  return { isVisible };
}

export default useScrollDirection;
