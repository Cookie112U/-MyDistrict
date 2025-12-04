import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const useApi = (apiFunction) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const execute = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiFunction(...args);
      
      if (!result.success) {
        setError(result.message);
        toast.error(result.message);
        return result;
      }
      
      setData(result.data);
      return result;
      
    } catch (err) {
      const errorMessage = err.message || 'Произошла ошибка';
      setError(errorMessage);
      toast.error(errorMessage);
      
      // Перенаправляем на логин при 401 ошибке
      if (err.response?.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        navigate('/login');
      }
      
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [apiFunction, navigate]);

  return { data, loading, error, execute };
};

export const useApiData = (apiFunction, autoFetch = true, params = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchData = useCallback(async (customParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiFunction({ ...params, ...customParams });
      
      if (!result.success) {
        setError(result.message);
        toast.error(result.message);
        return result;
      }
      
      setData(result.data);
      return result;
      
    } catch (err) {
      const errorMessage = err.message || 'Произошла ошибка';
      setError(errorMessage);
      toast.error(errorMessage);
      
      if (err.response?.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        navigate('/login');
      }
      
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [apiFunction, params, navigate]);

  // Автоматический запрос при монтировании
  useState(() => {
    if (autoFetch) {
      fetchData();
    }
  });

  const refetch = (customParams = {}) => fetchData(customParams);

  return { data, loading, error, refetch };
};

export default useApi;