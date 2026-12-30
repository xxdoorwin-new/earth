import { getLunarCalendarInfo } from './astronomy';
import type { AppConfig, EarthProbeInfo, ISSState, LayerConfig, MoonInfo, WeatherGrid } from './types';

const LAYER_LABELS: Array<{ key: keyof LayerConfig; label: string }> = [
  { key: 'dayNight', label: '昼夜更替' },
  { key: 'cityLights', label: '城市夜景灯' },
  { key: 'temperature', label: '温度分布图' },
  { key: 'windParticles', label: '大气环流流线' },
  { key: 'cloudsAndRain', label: '云层与降雨' },
  { key: 'riversAndMountains', label: '山川与河流线' },
  { key: 'geoLabels', label: '山川城市标注' },
  { key: 'graticule', label: '经纬线网格' },
  { key: 'aurora', label: '南北极极光' },
  { key: 'iss', label: '空间站 (ISS & 天宫)' },
  { key: 'satellites', label: '实时人造卫星' },
  { key: 'flights', label: '实时民航客机' },
  { key: 'geology', label: '地震/自然事件' },
  { key: 'oceanCurrents', label: '全球大洋洋流' },
  { key: 'airQuality', label: '全球空气质量(AQI)' },
  { key: 'migrationAndRoutes', label: '候鸟迁徙与海运光缆' },
  { key: 'moon', label: '上方实时月相' },
  { key: 'hud', label: '右上角时间农历' }
];

const TIMEZONES: Array<{ offset: number; label: string }> = [
  { offset: 8, label: '东八区 UTC+8 (北京)' },
  { offset: 9, label: '东九区 UTC+9 (东京)' },
  { offset: 0, label: '零时区 UTC+0 (伦敦)' },
  { offset: 1, label: '东一区 UTC+1 (巴黎)' },
  { offset: 3, label: '东三区 UTC+3 (莫斯科)' },
  { offset: 5.5, label: '东五半区 UTC+5:30 (新德里)' },
  { offset: 10, label: '东十区 UTC+10 (悉尼)' },
  { offset: -5, label: '西五区 UTC-5 (纽约)' },
  { offset: -8, label: '西八区 UTC-8 (洛杉矶)' }
];

export class HudManager {
  private hudEl: HTMLElement;
  private moonCaptionEl: HTMLElement;
  private tempLegendEl: HTMLElement;
  private probeCardEl: HTMLElement;
  private previewControlsEl: HTMLElement;
  private onConfigChange: (next: AppConfig) => void;
  private onManualWeatherRefresh: () => void;
  private onProbeClose: () => void;
  private isWebViewHost: boolean;

  constructor(
    onConfigChange: (next: AppConfig) => void,
    onManualWeatherRefresh: () => void,
    onProbeClose: () => void
  ) {
    this.hudEl = document.getElementById('hud-top-right')!;
    this.moonCaptionEl = document.getElementById('moon-caption')!;
    this.tempLegendEl = document.getElementById('temp-legend')!;
    this.probeCardEl = document.getElementById('probe-card')!;
    this.previewControlsEl = document.getElementById('preview-controls')!;
    this.onConfigChange = onConfigChange;
    this.onManualWeatherRefresh = onManualWeatherRefresh;
    this.onProbeClose = onProbeClose;

    // Detect if hosted inside our native C# WebView2 desktop wallpaper shell
    this.isWebViewHost = Boolean((window as unknown as { chrome?: { webview?: unknown } }).chrome?.webview);

    this.tempLegendEl.innerHTML = `
      <div class="legend-title">地表温度 (°C)</div>
      <div class="legend-bar"></div>
      <div class="legend-ticks">
        <span>-35°</span><span>-15°</span><span>0°</span><span>15°</span><span>30°</span><span>40°</span>
      </div>
    `;
  }

  public update(
    config: AppConfig,
    moon: MoonInfo | null,
    weather: WeatherGrid,
    iss: ISSState | null,
    tiangong: ISSState | null = null,
    liveSatClouds = false,
    flightCount = 0,
    satCount = 0
  ): void {
    const now = new Date();
    const cal = getLunarCalendarInfo(now, config.timezoneOffset);

    // 1. Top-Right Clock & Lunar Badge
    this.hudEl.style.display = config.layers.hud ? 'block' : 'none';
    if (config.layers.hud) {
      const modeText =
        config.rotationMode === 'fixed'
          ? `${config.timezoneLabel} · 固定居中`
          : `地球自转 ${config.rotationSpeed.toFixed(1)}°/s`;

      const weatherTime = new Date(weather.updatedAt).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
      const weatherText =
        weather.source === 'open-meteo'
          ? `${liveSatClouds ? '卫星云图+实时气象' : '实时气象'} · ${weatherTime}`
          : liveSatClouds
            ? '卫星云图已同步 · 气象加载中'
            : '气象模型 · 正在同步';

      const fmtCoord = (s: ISSState) =>
        `${Math.abs(s.lat).toFixed(1)}°${s.lat >= 0 ? 'N' : 'S'} ${Math.abs(s.lon).toFixed(1)}°${s.lon >= 0 ? 'E' : 'W'} · ${Math.round(s.altitudeKm)}km`;
      const issText = iss ? `ISS ${iss.live ? '[实时]' : '[推演]'} ${fmtCoord(iss)}` : '';
      const tgText = tiangong ? `天宫 ${tiangong.live ? '[实时]' : '[推演]'} ${fmtCoord(tiangong)}` : '';

      this.hudEl.innerHTML = `
        <div class="hud-time">${cal.timeStr}</div>
        <div class="hud-date">${cal.dateStr} · ${cal.weekdayZh}</div>
        <div class="hud-lunar">
          <span>${cal.ganZhiYear}${cal.zodiac ? `(${cal.zodiac})` : ''} ${cal.lunarMonthDay}</span>
          ${cal.solarTerm ? `<span class="hud-pill">${cal.solarTerm}</span>` : ''}
        </div>
        <div class="hud-meta">
          <span>${modeText}</span>
          <span>${weatherText}</span>
          ${config.layers.iss && issText ? `<span>${issText}</span>` : ''}
          ${config.layers.iss && tgText ? `<span style="color:#fde68a;">${tgText}</span>` : ''}
          ${config.layers.flights && flightCount > 0 ? `<span style="color:#fef08a;">✈ 民航客机 [实时] ${flightCount} 架次</span>` : ''}
          ${config.layers.satellites && satCount > 0 ? `<span style="color:#6ee7b7;">🛰 在轨卫星 [实时] ${satCount} 颗</span>` : ''}
        </div>
      `;
    }

    // 2. Moon phase caption under top 3D Moon
    this.moonCaptionEl.style.display = config.layers.moon && moon ? 'block' : 'none';
    if (config.layers.moon && moon) {
      const pct = Math.round(moon.illumination * 100);
      this.moonCaptionEl.innerHTML = `${moon.phaseNameZh} · 亮面 ${pct}% · 月龄 ${moon.ageDays.toFixed(1)}天`;
    }

    // 3. Temperature legend
    this.tempLegendEl.style.display = config.layers.temperature && config.layers.hud ? 'block' : 'none';
  }

  public renderProbe(info: EarthProbeInfo | null): void {
    if (!info) {
      this.probeCardEl.style.display = 'none';
      return;
    }
    const latStr = `${Math.abs(info.lat).toFixed(2)}°${info.lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(info.lon).toFixed(2)}°${info.lon >= 0 ? 'E' : 'W'}`;
    const nearText =
      info.nearestCityDistKm < 120
        ? `${info.nearestCity}附近`
        : `距${info.nearestCity} ${info.nearestCityDistKm}km`;

    this.probeCardEl.style.display = 'block';
    this.probeCardEl.innerHTML = `
      <div class="probe-header">
        <span class="probe-title">📍 地球探针 · ${nearText}</span>
        <button class="probe-close" id="btn-close-probe" title="关闭">×</button>
      </div>
      <div class="probe-grid">
        <span class="probe-k">地理坐标</span><span class="probe-v">${latStr}, ${lonStr}</span>
        <span class="probe-k">当地太阳时</span><span class="probe-v">${info.solarTimeStr} (${info.isDaylight ? '白天' : '黑夜'})</span>
        <span class="probe-k">实时气温</span><span class="probe-v">${info.tempC.toFixed(1)} °C</span>
        <span class="probe-k">实时风场</span><span class="probe-v">${info.windDirZh} · ${info.windSpeedMs.toFixed(1)} m/s</span>
        <span class="probe-k">云量 / 降水</span><span class="probe-v">${info.cloudPct}% · ${info.precipMm > 0.1 ? `${info.precipMm} mm/h` : '无降水'}</span>
      </div>
    `;
    document.getElementById('btn-close-probe')?.addEventListener('click', () => {
      this.onProbeClose();
    });
  }

  /**
   * Renders an unobtrusive settings drawer ONLY when opened in a regular browser for previewing.
   * Inside the Windows Desktop Wallpaper host, controls live in the native System Tray menu.
   */
  public renderPreviewControls(config: AppConfig): void {
    if (this.isWebViewHost) {
      this.previewControlsEl.style.display = 'none';
      return;
    }

    this.previewControlsEl.style.display = 'block';
    const isOpen = this.previewControlsEl.dataset.open === 'true';

    this.previewControlsEl.innerHTML = `
      <button class="preview-toggle-btn" id="btn-toggle-panel">${isOpen ? '收起控制面板' : '⚙ 图层与时区设置'}</button>
      ${
        isOpen
          ? `
        <div class="preview-panel">
          <div class="panel-section">
            <div class="panel-heading">视角与旋转</div>
            <div class="panel-row">
              <label>模式</label>
              <select id="sel-mode">
                <option value="fixed" ${config.rotationMode === 'fixed' ? 'selected' : ''}>锁定指定时区</option>
                <option value="rotate" ${config.rotationMode === 'rotate' ? 'selected' : ''}>自动旋转地球</option>
              </select>
            </div>
            <div class="panel-row">
              <label>时区</label>
              <select id="sel-tz">
                ${TIMEZONES.map(
                  (tz) =>
                    `<option value="${tz.offset}" ${config.timezoneOffset === tz.offset ? 'selected' : ''}>${tz.label}</option>`
                ).join('')}
              </select>
            </div>
            <div class="panel-row">
              <label>转速 (${config.rotationSpeed.toFixed(1)}°/s)</label>
              <input id="rng-speed" type="range" min="0.5" max="12" step="0.5" value="${config.rotationSpeed}" />
            </div>
          </div>
          <div class="panel-section">
            <div class="panel-heading">图层开关</div>
            <div class="layer-grid">
              ${LAYER_LABELS.map(
                (item) => `
                <label class="layer-item">
                  <input type="checkbox" data-layer="${item.key}" ${config.layers[item.key] ? 'checked' : ''} />
                  <span>${item.label}</span>
                </label>
              `
              ).join('')}
            </div>
          </div>
          <div class="panel-actions">
            <button id="btn-refresh-weather">刷新实时气象</button>
          </div>
        </div>
      `
          : ''
      }
    `;

    const toggleBtn = document.getElementById('btn-toggle-panel');
    toggleBtn?.addEventListener('click', () => {
      this.previewControlsEl.dataset.open = isOpen ? 'false' : 'true';
      this.renderPreviewControls(config);
    });

    if (!isOpen) return;

    document.getElementById('sel-mode')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value as 'fixed' | 'rotate';
      this.onConfigChange({ ...config, rotationMode: val });
    });

    document.getElementById('sel-tz')?.addEventListener('change', (e) => {
      const offset = Number((e.target as HTMLSelectElement).value);
      const found = TIMEZONES.find((t) => t.offset === offset);
      this.onConfigChange({
        ...config,
        timezoneOffset: offset,
        timezoneLabel: found ? found.label.split(' ')[0] + ` UTC${offset >= 0 ? '+' : ''}${offset}` : `UTC${offset}`
      });
    });

    document.getElementById('rng-speed')?.addEventListener('input', (e) => {
      const speed = Number((e.target as HTMLInputElement).value);
      this.onConfigChange({ ...config, rotationSpeed: speed });
    });

    this.previewControlsEl.querySelectorAll<HTMLInputElement>('input[data-layer]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const key = cb.dataset.layer as keyof LayerConfig;
        this.onConfigChange({
          ...config,
          layers: { ...config.layers, [key]: cb.checked }
        });
      });
    });

    document.getElementById('btn-refresh-weather')?.addEventListener('click', () => {
      this.onManualWeatherRefresh();
    });
  }
}
