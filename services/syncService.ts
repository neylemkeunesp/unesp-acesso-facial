
import { UserRegistration } from '../types';

export const syncToGoogleSheets = async (registration: UserRegistration, scriptUrl: string): Promise<boolean> => {
  if (!scriptUrl) return false;
  
  // Sanitização crítica: remove espaços que causam "Illegal Request"
  const cleanUrl = scriptUrl.trim();
  
  try {
    // FIX "MALFORMED REQUEST":
    // 1. Não enviamos headers manuais. O navegador define 'text/plain' automaticamente em 'no-cors'.
    // 2. Body é string pura.
    await fetch(cleanUrl, {
      method: 'POST',
      mode: 'no-cors',
      cache: 'no-cache',
      credentials: 'omit', // Mantém omit para evitar erro 401
      body: JSON.stringify({
        email: registration.email,
        timestamp: registration.timestamp,
        photoFront1: registration.photoFront1,
        photoFront2: registration.photoFront2
      }),
    });
    
    return true;
  } catch (error) {
    console.error("Erro no envio:", error);
    return false;
  }
};

export const testSyncConnection = async (scriptUrl: string): Promise<boolean> => {
  const cleanUrl = scriptUrl.trim();
  try {
    await fetch(cleanUrl, {
      method: 'POST',
      mode: 'no-cors',
      credentials: 'omit',
      // Sem headers explícitos para evitar rejeição do servidor
      body: JSON.stringify({
        email: "teste_protocolo_v4@unesp.br",
        timestamp: new Date().toISOString(),
        photoFront1: "data:image/png;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        photoFront2: "data:image/png;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
      }),
    });
    return true;
  } catch (e) {
    console.error("Falha no teste:", e);
    return false;
  }
};
