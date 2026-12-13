import React, { useEffect } from 'react';
import { isDemoMode } from '../../demo/mode';

declare global {
  interface Window {
    watsonAssistantChatOptions?: {
      integrationID: string;
      region: string;
      serviceInstanceID: string;
      onLoad: (instance: any) => Promise<void>;
      clientVersion?: string;
    };
  }
}

export const WatsonAssistantChat: React.FC = () => {
  useEffect(() => {
    if (isDemoMode()) return;

    const integrationID = import.meta.env.VITE_WATSON_INTEGRATION_ID;
    const region = import.meta.env.VITE_WATSON_REGION || 'us-south';
    const serviceInstanceID = import.meta.env.VITE_WATSON_SERVICE_INSTANCE_ID;

    // Si no están configuradas las variables, degradación elegante (no cargar nada)
    if (!integrationID || !serviceInstanceID) {
      return;
    }

    window.watsonAssistantChatOptions = {
      integrationID,
      region,
      serviceInstanceID,
      onLoad: async (instance: any) => {
        await instance.render();
      },
    };

    const script = document.createElement('script');
    script.src = `https://web-chat.global.assistant.watson.appdomain.cloud/versions/${
      window.watsonAssistantChatOptions.clientVersion || 'latest'
    }/WatsonAssistantChatEntry.js`;
    script.async = true;
    document.head.appendChild(script);

    return () => {
      // Limpieza si el componente se desmonta
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return null;
};
