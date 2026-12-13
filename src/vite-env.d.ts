/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_WS_URL?: string;
  readonly VITE_DEMO_MODE?: string;
  readonly DEMO_MODE?: string;
  readonly VITE_WATSON_INTEGRATION_ID?: string;
  readonly VITE_WATSON_REGION?: string;
  readonly VITE_WATSON_SERVICE_INSTANCE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
