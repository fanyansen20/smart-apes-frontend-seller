import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const useDelayNavigate = () => {
  const navigate = useNavigate();

  /**
   * @param {string} path
   * @param {number} delay - Timeout in milisecond
   * @returns {NodeJS.Timeout}
   */
  const navigateTimer = (path, delay = 500) =>
    setTimeout(() => navigate(path), delay);

  useEffect(() => {
    return () => clearTimeout(navigateTimer);
  }, []);

  return navigateTimer;
};
