let loaded = false;

export async function ensureModelViewer(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await import('@google/model-viewer');
  const MV = customElements.get('model-viewer') as
    | (CustomElementConstructor & { dracoDecoderLocation?: string })
    | undefined;
  if (MV) {
    MV.dracoDecoderLocation =
      'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/';
  }
}
