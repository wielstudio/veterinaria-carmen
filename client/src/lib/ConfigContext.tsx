import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_CONFIG, fusionarConConfigPorDefecto, setConfigActiva, type AppConfig } from './config';

interface ConfigValue {
  config: AppConfig;
  /** Reemplaza la configuración en memoria (lo usa el panel de admin después de guardar). */
  actualizar: (c: AppConfig) => void;
}

const ConfigContext = createContext<ConfigValue>({ config: DEFAULT_CONFIG, actualizar: () => undefined });

/**
 * Carga la configuración editable (productos, horarios, contacto…) desde el servidor.
 * Mientras llega, o si el servidor no responde, el sitio usa los valores por defecto.
 */
export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);

  const actualizar = useCallback((c: AppConfig) => {
    setConfigActiva(c);
    setConfig(c);
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch('/api/config', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: unknown) => {
        if (data) actualizar(fusionarConConfigPorDefecto(data));
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [actualizar]);

  const value = useMemo(() => ({ config, actualizar }), [config, actualizar]);
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export const useConfig = () => useContext(ConfigContext);
