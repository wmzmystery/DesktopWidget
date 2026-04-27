const si = require('systeminformation');
const { ipcRenderer } = require('electron');

let isCollapsed = false;

function toggleCollapse() {
  isCollapsed = !isCollapsed;
  document.body.classList.toggle('collapsed');
  document.querySelector('.toggle-btn').textContent = isCollapsed ? '+' : '−';
  ipcRenderer.send('toggle-collapse', isCollapsed);
}

function closeApp() {
  ipcRenderer.send('close-app');
}

async function updateStats() {
  if (isCollapsed) return;

  let cpuPercent = 'N/A';
  let ramPercent = 'N/A';
  let storagePercent = 'N/A';
  let downloadSpeed = 'N/A';
  let uploadSpeed = 'N/A';

  try {
    const cpuLoad = await si.currentLoad();
    cpuPercent = cpuLoad.currentLoad.toFixed(1);
  } catch (e) { console.error('CPU load error:', e); }

  try {
    const mem = await si.mem();
    ramPercent = ((mem.used / mem.total) * 100).toFixed(1);
  } catch (e) { console.error('Memory error:', e); }

  try {
    const fs = await si.fsSize();
    storagePercent = fs.length > 0 ? ((fs[0].used / fs[0].size) * 100).toFixed(1) : 'N/A';
  } catch (e) { console.error('Storage error:', e); }

  try {
    const netStats = await si.networkStats();
    downloadSpeed = netStats.length > 0 ? (netStats[0].rx_sec / 1024 / 1024).toFixed(2) : 'N/A';
    uploadSpeed = netStats.length > 0 ? (netStats[0].tx_sec / 1024 / 1024).toFixed(2) : 'N/A';
  } catch (e) { console.error('Network error:', e); }

  document.getElementById('stats').innerHTML = `
    <div class="stat cpu">
      <div class="stat-label"><span class="stat-icon">⚙️</span>CPU</div>
      <div class="stat-value">${cpuPercent}%</div>
    </div>
    <div class="stat ram">
      <div class="stat-label"><span class="stat-icon">💾</span>RAM</div>
      <div class="stat-value">${ramPercent}%</div>
    </div>
    <div class="stat storage">
      <div class="stat-label"><span class="stat-icon">📊</span>Storage</div>
      <div class="stat-value">${storagePercent}%</div>
    </div>
    <div class="stat download">
      <div class="stat-label"><span class="stat-icon">⬇️</span>Download</div>
      <div class="stat-value">${downloadSpeed} MB/s</div>
    </div>
    <div class="stat upload">
      <div class="stat-label"><span class="stat-icon">⬆️</span>Upload</div>
      <div class="stat-value">${uploadSpeed} MB/s</div>
    </div>
  `;
}

updateStats();
setInterval(updateStats, 2000);