/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL that receives the contact form (POST, JSON). See README → "Contact form". */
  readonly VITE_CONTACT_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
