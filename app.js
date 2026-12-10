// Fills in the newest release from the public repo's GitHub releases (D157): its
// version, and a download button for Windows and for Android.

/** `owner/name`: from a GitHub Pages address, else the repo the page was built for. */
function repoOf(location, fallback) {
  const owner = location.hostname.match(/^([^.]+)\.github\.io$/)?.[1];
  const name = location.pathname.split('/').find(Boolean);
  return owner && name ? `${owner}/${name}` : fallback;
}

function offer(link, asset) {
  if (!asset) return;
  link.href = asset.browser_download_url;
  link.removeAttribute('aria-disabled');
  const size = link.querySelector('.size');
  if (size) size.textContent = ` (${Math.round(asset.size / 1e6)} MB)`;
}

async function showLatest() {
  const repo = repoOf(window.location, document.body.dataset.repo);
  const status = document.getElementById('status');
  const all = `https://github.com/${repo}/releases`;
  try {
    const reply = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!reply.ok) throw new Error(`GitHub answered ${reply.status}`);
    const release = await reply.json();
    const assets = release.assets ?? [];
    const named = (end) => assets.find((a) => a.name.endsWith(end));
    offer(document.getElementById('windows'), named('.exe'));
    offer(document.getElementById('android'), named('.apk'));
    offer(document.getElementById('sums'), named('SHA256SUMS'));
    status.textContent = `Version ${release.tag_name.replace(/^v/, '')}`;
  } catch {
    status.innerHTML = '';
    const link = Object.assign(document.createElement('a'), {
      href: all,
      textContent: 'See the releases on GitHub',
    });
    status.append('The latest release couldn’t be loaded. ', link, '.');
  }
}

// On an Android phone, its button comes first.
if (/Android/i.test(navigator.userAgent)) {
  const android = document.getElementById('android');
  android.parentElement.prepend(android);
}

showLatest();
