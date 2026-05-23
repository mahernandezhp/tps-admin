export const apiFetch = async (url: string, options: RequestInit = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  
  const headers = new Headers(options.headers || {});
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
        // Devuelve una promesa que nunca se resuelve para evitar que .json() falle mientras el navegador redirige
        return new Promise(() => {});
      }
    }

    // Interceptamos la respuesta para hacer que .json() sea a prueba de fallos
    // Si el backend devuelve un string vacío o HTML, evitamos el "Unexpected end of JSON input"
    const originalJson = response.json.bind(response);
    response.json = async () => {
      try {
        const text = await response.text();
        if (!text) return { data: [], message: 'Empty response from server' };
        return JSON.parse(text);
      } catch (e) {
        console.error('API Fetch JSON Parse Error:', e);
        return { data: [], message: 'Invalid JSON from server' };
      }
    };

    return response;
  } catch (error) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('backend-offline'));
    }
    // Return a fake response with empty data to prevent components from crashing
    return new Response(JSON.stringify({ data: [], message: 'Backend Offline' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
