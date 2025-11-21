import createDebug from 'debug';

// Crear debuggers para diferentes módulos
export const debugApp = createDebug('cotui:app');
export const debugDB = createDebug('cotui:db');
export const debugPedidos = createDebug('cotui:pedidos');
export const debugAuth = createDebug('cotui:auth');
export const debugSocket = createDebug('cotui:socket');
export const debugDelivery = createDebug('cotui:delivery');

export default createDebug;
