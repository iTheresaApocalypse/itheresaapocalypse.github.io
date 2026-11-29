// Read the independently published snapshot directly, without waiting for a
// Pages rebuild or requiring visitors to reach the statistics backend.
const endpoint = 'https://raw.githubusercontent.com/iTheresaApocalypse/itheresaapocalypse.github.io/master/assets/data/publication-statistics.json';
// The same-origin copy covers networks that cannot reach GitHub's raw domain.
// Both responses may arrive in either order; per-metric timestamps decide.
const endpoints = [endpoint, '/assets/data/publication-statistics.json'];
let pending = false;

function validUpdate(value, timestamp, previous) {
  return Number.isSafeInteger(value) && value >= 0 && Number.isFinite(Date.parse(timestamp)) &&
    (!Number.isFinite(Date.parse(previous)) || Date.parse(timestamp) >= Date.parse(previous));
}

async function refreshPublicationStatistics() {
  if (pending || document.hidden) return;
  pending = true;
  try {
    await Promise.allSettled(endpoints.map(async url => {
    const response = await fetch(`${url}?minute=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    if (!response.ok) return;
    const data = await response.json();
    for (const element of document.querySelectorAll('[data-github-stars]')) {
      const metric = Object.values(data.github_stars || {}).find(item => item.repository?.toLowerCase() === element.dataset.githubStars.toLowerCase());
      if (!metric || !validUpdate(metric.stars, metric.updated_at, element.dataset.updatedAt)) continue;
      element.textContent = `★ ${metric.stars}`;
      element.dataset.updatedAt = metric.updated_at;
      element.setAttribute('aria-label', `${metric.stars} GitHub stars`);
      element.title = `GitHub stars · updated ${metric.updated_at} · daily at 08:17 Beijing time`;
    }
    for (const element of document.querySelectorAll('[data-hf-downloads]')) {
      const metric = data.huggingface_downloads?.[element.dataset.hfDownloads];
      if (!metric || !validUpdate(metric.total, metric.updated_at, element.dataset.hfUpdatedAt)) continue;
      element.textContent = `↓ ${metric.total}`;
      element.dataset.hfUpdatedAt = metric.updated_at;
      element.setAttribute('aria-label', element.getAttribute('aria-label').replace(/^\d+/, String(metric.total)));
      element.title = element.title.replace(/ · updated .*$/, ` · updated ${metric.updated_at} · daily at 08:17 Beijing time`);
    }
    }));
  } catch {
    // Keep the rendered snapshot or last successful response during outages.
  } finally { pending = false; }
}

refreshPublicationStatistics();
setInterval(refreshPublicationStatistics, 30000);
document.addEventListener('visibilitychange', refreshPublicationStatistics);
