async function loadRelease() {
  const response = await fetch('updates/latest.json', { cache: 'no-cache' });
  if (!response.ok) return;
  const release = await response.json();
  const { version, assets } = release;
  if (!/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(version) || !assets?.setup || !assets?.portable) return;
  const root = 'https://github.com/ivanb12/ivanb12.github.io/releases';
  const tag = `nexus-v${version}`;
  document.querySelector('[data-version]').textContent = `v${version}`;
  document.querySelector('[data-release]').href = `${root}/tag/${tag}`;
  for (const [type, suffix] of [['setup', 'Setup'], ['portable', 'portable']]) {
    const asset = assets[type];
    document.querySelector(`[data-asset="${type}"]`).href = `${root}/download/${tag}/Nexus-Launcher-${version}-${suffix}.exe`;
    if (Number.isFinite(asset.bytes) && asset.bytes > 0) {
      document.querySelector(`[data-size="${type}"]`).textContent = `${(asset.bytes / 1000000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} MB`;
    }
    if (/^[0-9a-f]{64}$/.test(asset.sha256)) document.querySelector(`[data-hash="${type}"]`).textContent = asset.sha256;
  }
  document.querySelector('.hashes').hidden = ![assets.setup, assets.portable].every(asset => /^[0-9a-f]{64}$/.test(asset.sha256));
}

loadRelease().catch(() => {});
