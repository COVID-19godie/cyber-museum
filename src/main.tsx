import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@google/model-viewer';
import './styles/global.css';
import { App } from './App';

// Configure Draco decoder on jsDelivr CDN (avoids unreachable www.gstatic.com in restricted networks)
const MV = customElements.get('model-viewer') as
  | (CustomElementConstructor & { dracoDecoderLocation?: string })
  | undefined;
if (MV) {
  MV.dracoDecoderLocation =
    'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/';
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
