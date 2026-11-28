import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { obtenerPerfil, obtenerPedidos, entregarPedido } from '../api';

const PedidoContext = createContext(null);

export function PedidoProvider({ children, repartidorId = 2 }) {
  const [pedidos, setPedidos] = useState([]);
  const [completados, setCompletados] = useState([]);
  const [repartidor, setRepartidor] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const [perfil, pendientes, entregados] = await Promise.all([
        obtenerPerfil(repartidorId),
        obtenerPedidos('pendientes', repartidorId),
        obtenerPedidos('completados', repartidorId),
      ]);
      setRepartidor(perfil);
      setPedidos(pendientes);
      setCompletados(entregados);
    } catch (e) {
      setError(e.message || 'No se pudo cargar la información');
    } finally {
      setCargando(false);
    }
  }, [repartidorId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const marcarCompletado = useCallback(async (id) => {
    await entregarPedido(id);
    await cargar();
    return true;
  }, [cargar]);

  const getById = useCallback((id) => {
    return [...pedidos, ...completados].find((pedido) => String(pedido.id) === String(id)) || null;
  }, [pedidos, completados]);

  const getByCodigo = useCallback((codigo) => {
    return [...pedidos, ...completados].find(
      (pedido) => String(pedido.codigoSeguimiento || '').toUpperCase() === String(codigo).toUpperCase()
    ) || null;
  }, [pedidos, completados]);

  const value = useMemo(() => ({
    pedidos,
    completados,
    repartidor,
    cargando,
    error,
    cargar,
    marcarCompletado,
    getById,
    getByCodigo,
  }), [pedidos, completados, repartidor, cargando, error, cargar, marcarCompletado, getById, getByCodigo]);

  return <PedidoContext.Provider value={value}>{children}</PedidoContext.Provider>;
}

export function usePedido() {
  const context = useContext(PedidoContext);
  if (!context) throw new Error('usePedido debe utilizarse dentro de PedidoProvider.');
  return context;
}
