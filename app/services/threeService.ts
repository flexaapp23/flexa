// Small helpers for loading 3D assets in the app.
// If you add a local placeholder.glb to `assets/models/`, uncomment the import below.
// eslint-disable-next-line import/no-unresolved
// import placeholder from '../../assets/models/placeholder.glb';

export async function resolveLocalAssetUri() {
  // If a local .glb is bundled (uncomment the import above), this helper will
  // return its URI. For now return null so callers fall back to remote defaults.
  // This avoids runtime errors when the asset is not present in the project.
  return null;
}
