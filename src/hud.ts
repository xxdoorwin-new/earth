import { getLunarCalendarInfo } from './astronomy';
import { trGlobe } from './globeL10n';
import {
  ALL_LAYER_KEYS,
  getFrontendStrings,
  getMoonPhaseLabel,
  isRtlLanguage,
  SUPPORTED_LANGUAGES
} from './i18n';
import type { AppConfig, EarthProbeInfo, ISSState, LayerConfig, MoonInfo, WeatherGrid } from './types';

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
  private currentLang = 'en';
  private lastProbeInfo: EarthProbeInfo | null = null;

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

    this.renderTempLegend('en');
  }

  private renderTempLegend(lang: string): void {
    const s = getFrontendStrings(lang);
    this.tempLegendEl.dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
    this.tempLegendEl.innerHTML = `
      <div class="legend-title">${s.tempLegendTitle}</div>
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
    const lang = config.language || 'en';
    if (lang !== this.currentLang) {
      this.currentLang = lang;
      this.renderTempLegend(lang);
      if (this.lastProbeInfo) {
        this.renderProbe(this.lastProbeInfo);
      }
    }
    const s = getFrontendStrings(lang);
    const rtl = isRtlLanguage(lang);
    const isZh = lang === 'zh-CN' || lang === 'zh-TW';

    const now = new Date();
    const cal = getLunarCalendarInfo(now, config.timezoneOffset);

    // Format localized Gregorian date + weekday for non-Chinese languages
    let dateLine = `${cal.dateStr} · ${cal.weekdayZh}`;
    if (!isZh) {
      try {
        const tzMs = now.getTime() + config.timezoneOffset * 3600000;
        const shifted = new Date(tzMs);
        dateLine = new Intl.DateTimeFormat(lang, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          weekday: 'short',
          timeZone: 'UTC'
        }).format(shifted);
      } catch {
        // fallback to default
      }
    }

    // 1. Top-Right Clock & Lunar Badge
    this.hudEl.style.display = config.layers.hud ? 'block' : 'none';
    this.hudEl.dir = rtl ? 'rtl' : 'ltr';
    if (config.layers.hud) {
      const tzSign = config.timezoneOffset >= 0 ? '+' : '';
      const tzShort = isZh ? config.timezoneLabel : `UTC${tzSign}${config.timezoneOffset}`;
      const modeText =
        config.rotationMode === 'fixed'
          ? `${tzShort} · ${s.fixedCenter}`
          : `${s.rotating} ${config.rotationSpeed.toFixed(1)}°/s`;

      let weatherTime = '';
      try {
        weatherTime = new Date(weather.updatedAt).toLocaleTimeString(lang, {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        });
      } catch {
        weatherTime = new Date(weather.updatedAt).toTimeString().slice(0, 5);
      }
      const weatherText =
        weather.source === 'open-meteo'
          ? `${liveSatClouds ? s.satCloudsAndWeather : s.liveWeather} · ${weatherTime}`
          : liveSatClouds
            ? s.satSyncedWeatherLoading
            : s.weatherModelSyncing;

      const fmtCoord = (st: ISSState) =>
        `${Math.abs(st.lat).toFixed(1)}°${st.lat >= 0 ? 'N' : 'S'} ${Math.abs(st.lon).toFixed(1)}°${st.lon >= 0 ? 'E' : 'W'} · ${Math.round(st.altitudeKm)}km`;
      const issText = iss ? `ISS ${iss.live ? s.liveTag : s.simTag} ${fmtCoord(iss)}` : '';
      const tgText = tiangong ? `${s.tiangong} ${tiangong.live ? s.liveTag : s.simTag} ${fmtCoord(tiangong)}` : '';

      this.hudEl.innerHTML = `
        <div class="hud-time">${cal.timeStr}</div>
        <div class="hud-date">${dateLine}</div>
        ${
          isZh
            ? `<div class="hud-lunar">
                <span>${cal.ganZhiYear}${cal.zodiac ? `(${cal.zodiac})` : ''} ${cal.lunarMonthDay}</span>
                ${cal.solarTerm ? `<span class="hud-pill">${cal.solarTerm}</span>` : ''}
              </div>`
            : ''
        }
        <div class="hud-meta">
          <span>${modeText}</span>
          <span>${weatherText}</span>
          ${config.layers.iss && issText ? `<span>${issText}</span>` : ''}
          ${config.layers.iss && tgText ? `<span style="color:#fde68a;">${tgText}</span>` : ''}
          ${config.layers.flights && flightCount > 0 ? `<span style="color:#fef08a;">${s.flightsLabel} ${s.liveTag} ${flightCount}${s.flightsUnit ? ' ' + s.flightsUnit : ''}</span>` : ''}
          ${config.layers.satellites && satCount > 0 ? `<span style="color:#6ee7b7;">${s.satsLabel} ${s.liveTag} ${satCount}${s.satsUnit ? ' ' + s.satsUnit : ''}</span>` : ''}
        </div>
      `;
    }

    // 2. Moon phase caption under top 3D Moon
    this.moonCaptionEl.style.display = config.layers.moon && moon ? 'block' : 'none';
    this.moonCaptionEl.dir = rtl ? 'rtl' : 'ltr';
    if (config.layers.moon && moon) {
      const pct = Math.round(moon.illumination * 100);
      const phaseName = getMoonPhaseLabel(moon.phase, lang);
      this.moonCaptionEl.innerHTML = `${phaseName} · ${s.moonIllum} ${pct}% · ${s.moonAge} ${moon.ageDays.toFixed(1)}${s.daysUnit}`;
    }

    // 3. Temperature legend
    this.tempLegendEl.style.display = config.layers.temperature && config.layers.hud ? 'block' : 'none';
  }

  public renderProbe(info: EarthProbeInfo | null): void {
    this.lastProbeInfo = info;
    if (!info) {
      this.probeCardEl.style.display = 'none';
      return;
    }
    const s = getFrontendStrings(this.currentLang);
    const latStr = `${Math.abs(info.lat).toFixed(2)}°${info.lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(info.lon).toFixed(2)}°${info.lon >= 0 ? 'E' : 'W'}`;
    const cityName = trGlobe(info.nearestCity, this.currentLang);
    const windDir = trGlobe(info.windDirZh, this.currentLang);
    const nearText =
      info.nearestCityDistKm < 120
        ? s.nearCity.replace('{city}', cityName)
        : s.distCity.replace('{city}', cityName).replace('{km}', String(info.nearestCityDistKm));

    this.probeCardEl.style.display = 'block';
    this.probeCardEl.dir = isRtlLanguage(this.currentLang) ? 'rtl' : 'ltr';
    this.probeCardEl.innerHTML = `
      <div class="probe-header">
        <span class="probe-title">${s.probeTitle} · ${nearText}</span>
        <button class="probe-close" id="btn-close-probe" title="${s.close}">×</button>
      </div>
      <div class="probe-grid">
        <span class="probe-k">${s.coordLabel}</span><span class="probe-v">${latStr}, ${lonStr}</span>
        <span class="probe-k">${s.solarTimeLabel}</span><span class="probe-v">${info.solarTimeStr} (${info.isDaylight ? s.daylight : s.nighttime})</span>
        <span class="probe-k">${s.liveTempLabel}</span><span class="probe-v">${info.tempC.toFixed(1)} °C</span>
        <span class="probe-k">${s.liveWindLabel}</span><span class="probe-v">${windDir} · ${info.windSpeedMs.toFixed(1)} m/s</span>
        <span class="probe-k">${s.cloudPrecipLabel}</span><span class="probe-v">${info.cloudPct}% · ${info.precipMm > 0.1 ? `${info.precipMm} mm/h` : s.noPrecip}</span>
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

    const lang = config.language || 'en';
    const s = getFrontendStrings(lang);
    const isZh = lang === 'zh-CN' || lang === 'zh-TW';

    this.previewControlsEl.style.display = 'block';
    const isOpen = this.previewControlsEl.dataset.open === 'true';

    this.previewControlsEl.innerHTML = `
      <button class="preview-toggle-btn" id="btn-toggle-panel">${isOpen ? s.panelClose : s.panelOpen}</button>
      ${
        isOpen
          ? `
        <div class="preview-panel" dir="${isRtlLanguage(lang) ? 'rtl' : 'ltr'}">
          <div class="panel-section">
            <div class="panel-heading">${s.panelView}</div>
            <div class="panel-row">
              <label>${s.panelLanguage}</label>
              <select id="sel-lang">
                ${SUPPORTED_LANGUAGES.map(
                  (l) => `<option value="${l.code}" ${lang === l.code ? 'selected' : ''}>${l.nativeName}</option>`
                ).join('')}
              </select>
            </div>
            <div class="panel-row">
              <label>${s.panelMode}</label>
              <select id="sel-mode">
                <option value="fixed" ${config.rotationMode === 'fixed' ? 'selected' : ''}>${s.modeFixed}</option>
                <option value="rotate" ${config.rotationMode === 'rotate' ? 'selected' : ''}>${s.modeRotate}</option>
              </select>
            </div>
            <div class="panel-row">
              <label>${s.panelTimezone}</label>
              <select id="sel-tz">
                ${TIMEZONES.map(
                  (tz) =>
                    `<option value="${tz.offset}" ${config.timezoneOffset === tz.offset ? 'selected' : ''}>${tz.label}</option>`
                ).join('')}
              </select>
            </div>
            <div class="panel-row">
              <label>${s.panelSpeed} (${config.rotationSpeed.toFixed(1)}°/s)</label>
              <input id="rng-speed" type="range" min="0.5" max="12" step="0.5" value="${config.rotationSpeed}" />
            </div>
          </div>
          <div class="panel-section">
            <div class="panel-heading">${s.panelLayers}</div>
            <div class="layer-grid">
              ${ALL_LAYER_KEYS.map(
                (item) => `
                <label class="layer-item">
                  <input type="checkbox" data-layer="${item.key}" ${config.layers[item.key] ? 'checked' : ''} />
                  <span>${isZh ? item.zh : item.en}</span>
                </label>
              `
              ).join('')}
            </div>
          </div>
          <div class="panel-actions">
            <button id="btn-refresh-weather">${s.refreshWeather}</button>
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

    document.getElementById('sel-lang')?.addEventListener('change', (e) => {
      const nextLang = (e.target as HTMLSelectElement).value;
      this.onConfigChange({ ...config, language: nextLang });
    });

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
