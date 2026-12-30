using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Net;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Win32;

namespace EarthLiveWallpaper
{
    public class LayerConfig
    {
        public bool dayNight = true;
        public bool cityLights = true;
        public bool temperature = true;
        public bool windParticles = true;
        public bool cloudsAndRain = true;
        public bool geoLabels = true;
        public bool riversAndMountains = true;
        public bool graticule = true;
        public bool aurora = true;
        public bool iss = true;
        public bool satellites = false;
        public bool flights = false;
        public bool geology = false;
        public bool oceanCurrents = false;
        public bool airQuality = false;
        public bool migrationAndRoutes = false;
        public bool moon = true;
        public bool hud = true;
    }

    public class AppConfig
    {
        public double timezoneOffset = 8;
        public string timezoneLabel = "东八区 UTC+8";
        public string rotationMode = "fixed";
        public double rotationSpeed = 2.5;
        public int fpsLimit = 30;
        public double temperatureOpacity = 0.20;
        public double cloudOpacity = 0.42;
        public double windDensity = 1.0;
        public bool paused = false;
        /// <summary>-1 = Primary monitor, 0..N-1 = Screen.AllScreens index, -2 = Span all monitors</summary>
        public int monitorIndex = -1;
        /// <summary>"wallpaper" (behind desktop icons) or "foreground" (covers desktop icons)</summary>
        public string displayMode = "wallpaper";
        public LayerConfig layers = new LayerConfig();
    }

    static class NativeMethods
    {
        public const uint SWP_NOZORDER = 0x0004;
        public const uint SWP_NOACTIVATE = 0x0010;
        public const uint SWP_SHOWWINDOW = 0x0040;
        public const uint SPI_SETDESKWALLPAPER = 0x0014;
        public const uint SPIF_SENDCHANGE = 0x02;

        public delegate bool EnumWindowsProc(IntPtr hwnd, IntPtr lParam);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern IntPtr FindWindowEx(IntPtr parentHandle, IntPtr childAfter, string className, string windowTitle);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern IntPtr SendMessageTimeout(
            IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam,
            uint fuFlags, uint uTimeout, out IntPtr lpdwResult);

        [DllImport("user32.dll")]
        [return: MarshalAs(UnmanagedType.Bool)]
        public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern IntPtr SetParent(IntPtr hWndChild, IntPtr hWndNewParent);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool SetWindowPos(
            IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

        [DllImport("user32.dll")]
        public static extern bool SetProcessDPIAware();

        [DllImport("user32.dll")]
        public static extern bool SetProcessDpiAwarenessContext(IntPtr dpiContext);

        [DllImport("shell32.dll")]
        public static extern int SHQueryUserNotificationState(out int pquns);

        [DllImport("user32.dll", CharSet = CharSet.Auto)]
        public static extern int SystemParametersInfo(uint uAction, uint uParam, string lpvParam, uint fuWinIni);

        [StructLayout(LayoutKind.Sequential)]
        public struct RECT
        {
            public int Left;
            public int Top;
            public int Right;
            public int Bottom;
        }

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

        [DllImport("user32.dll")]
        [return: MarshalAs(UnmanagedType.Bool)]
        public static extern bool InvalidateRect(IntPtr hWnd, IntPtr lpRect, bool bErase);

        public static IntPtr GetDesktopWorkerW()
        {
            IntPtr progman = FindWindow("Progman", null);
            if (progman == IntPtr.Zero) return IntPtr.Zero;

            IntPtr result;
            SendMessageTimeout(progman, 0x052C, new IntPtr(0xD), new IntPtr(0x1), 0x0, 1000, out result);

            IntPtr workerw = IntPtr.Zero;
            EnumWindows(delegate (IntPtr topHandle, IntPtr lParam)
            {
                IntPtr shellDll = FindWindowEx(topHandle, IntPtr.Zero, "SHELLDLL_DefView", null);
                if (shellDll != IntPtr.Zero)
                {
                    workerw = FindWindowEx(IntPtr.Zero, topHandle, "WorkerW", null);
                    return false;
                }
                return true;
            }, IntPtr.Zero);

            if (workerw == IntPtr.Zero)
            {
                workerw = FindWindowEx(progman, IntPtr.Zero, "WorkerW", null);
            }

            return workerw != IntPtr.Zero ? workerw : progman;
        }
    }

    public class SettingsDialog : Form
    {
        private AppConfig _config;
        private Action _onChanged;
        private Action _onMonitorChanged;
        private Action _onRefreshWeather;
        private Func<bool> _getStartup;
        private Action<bool> _setStartup;

        public SettingsDialog(
            AppConfig config,
            Action onChanged,
            Action onMonitorChanged,
            Action onRefreshWeather,
            Func<bool> getStartup,
            Action<bool> setStartup)
        {
            _config = config;
            _onChanged = onChanged;
            _onMonitorChanged = onMonitorChanged;
            _onRefreshWeather = onRefreshWeather;
            _getStartup = getStartup;
            _setStartup = setStartup;

            Text = "地球动态壁纸 - 后台设置";
            StartPosition = FormStartPosition.CenterScreen;
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = false;
            Size = new Size(470, 735);
            BackColor = Color.FromArgb(15, 23, 42);
            ForeColor = Color.FromArgb(241, 245, 249);
            Font = new Font("Microsoft YaHei UI", 9.5f);

            BuildUI();
        }

        private void BuildUI()
        {
            int y = 16;

            // 1. Monitor Selection
            AddSectionHeader("显示器设置", ref y);
            Label lblMon = new Label { Text = "目标显示器：", Location = new Point(20, y + 4), AutoSize = true };
            ComboBox cbMon = new ComboBox
            {
                Location = new Point(125, y),
                Width = 310,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            var screens = Screen.AllScreens;
            int selectedMonCombo = 0;
            for (int i = 0; i < screens.Length; i++)
            {
                var sc = screens[i];
                string tag = sc.Primary ? "主显示器" : "扩展显示器";
                cbMon.Items.Add(string.Format("显示器 {0} ({1} · {2}×{3})", i + 1, tag, sc.Bounds.Width, sc.Bounds.Height));
                if (_config.monitorIndex == i || (_config.monitorIndex == -1 && sc.Primary))
                {
                    selectedMonCombo = i;
                }
            }
            cbMon.Items.Add("跨越所有显示器平铺");
            if (_config.monitorIndex == -2) selectedMonCombo = screens.Length;
            cbMon.SelectedIndex = selectedMonCombo;
            cbMon.SelectedIndexChanged += (s, e) =>
            {
                _config.monitorIndex = cbMon.SelectedIndex == screens.Length ? -2 : cbMon.SelectedIndex;
                _onMonitorChanged();
                _onChanged();
            };
            Controls.Add(lblMon);
            Controls.Add(cbMon);
            y += 34;

            Label lblDisp = new Label { Text = "显示层级：", Location = new Point(20, y + 4), AutoSize = true };
            ComboBox cbDisp = new ComboBox
            {
                Location = new Point(125, y),
                Width = 310,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            cbDisp.Items.AddRange(new object[] { "桌面壁纸模式（显示在桌面图标下方）", "前端显示模式（遮盖桌面图标）" });
            cbDisp.SelectedIndex = _config.displayMode == "foreground" ? 1 : 0;
            cbDisp.SelectedIndexChanged += (s, e) =>
            {
                _config.displayMode = cbDisp.SelectedIndex == 1 ? "foreground" : "wallpaper";
                _onMonitorChanged();
                _onChanged();
            };
            Controls.Add(lblDisp);
            Controls.Add(cbDisp);
            y += 38;

            // 2. View & Rotation
            AddSectionHeader("地球视角与旋转", ref y);
            Label lblMode = new Label { Text = "运行模式：", Location = new Point(20, y + 4), AutoSize = true };
            ComboBox cbMode = new ComboBox
            {
                Location = new Point(125, y),
                Width = 310,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            cbMode.Items.AddRange(new object[] { "锁定所选时区居中（仅昼夜变化）", "地球仪自动旋转" });
            cbMode.SelectedIndex = _config.rotationMode == "rotate" ? 1 : 0;
            cbMode.SelectedIndexChanged += (s, e) =>
            {
                _config.rotationMode = cbMode.SelectedIndex == 1 ? "rotate" : "fixed";
                _onChanged();
            };
            Controls.Add(lblMode);
            Controls.Add(cbMode);
            y += 34;

            Label lblTz = new Label { Text = "居中时区：", Location = new Point(20, y + 4), AutoSize = true };
            ComboBox cbTz = new ComboBox
            {
                Location = new Point(125, y),
                Width = 310,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            var tzs = new[]
            {
                new { Offset = 8.0, Label = "东八区 UTC+8", Display = "东八区 UTC+8 (北京/上海)" },
                new { Offset = 9.0, Label = "东九区 UTC+9", Display = "东九区 UTC+9 (东京/首尔)" },
                new { Offset = 10.0, Label = "东十区 UTC+10", Display = "东十区 UTC+10 (悉尼)" },
                new { Offset = 5.5, Label = "东五半区 UTC+5:30", Display = "东五半区 UTC+5:30 (新德里)" },
                new { Offset = 3.0, Label = "东三区 UTC+3", Display = "东三区 UTC+3 (莫斯科)" },
                new { Offset = 1.0, Label = "东一区 UTC+1", Display = "东一区 UTC+1 (巴黎/柏林)" },
                new { Offset = 0.0, Label = "零时区 UTC+0", Display = "零时区 UTC+0 (伦敦)" },
                new { Offset = -5.0, Label = "西五区 UTC-5", Display = "西五区 UTC-5 (纽约)" },
                new { Offset = -8.0, Label = "西八区 UTC-8", Display = "西八区 UTC-8 (洛杉矶)" }
            };
            int tzIdx = 0;
            for (int i = 0; i < tzs.Length; i++)
            {
                cbTz.Items.Add(tzs[i].Display);
                if (Math.Abs(tzs[i].Offset - _config.timezoneOffset) < 0.01) tzIdx = i;
            }
            cbTz.SelectedIndex = tzIdx;
            cbTz.SelectedIndexChanged += (s, e) =>
            {
                var tz = tzs[cbTz.SelectedIndex];
                _config.timezoneOffset = tz.Offset;
                _config.timezoneLabel = tz.Label;
                _onChanged();
            };
            Controls.Add(lblTz);
            Controls.Add(cbTz);
            y += 34;

            AddSliderRow("自转速度", 5, 120, (int)Math.Round(_config.rotationSpeed * 10),
                v => string.Format("{0:0.0}°/s", v / 10.0),
                v => { _config.rotationSpeed = v / 10.0; _onChanged(); }, ref y);

            // 3. Visual Sliders
            AddSectionHeader("气象与性能调节", ref y);
            AddSliderRow("温度透明度", 0, 80, (int)Math.Round(_config.temperatureOpacity * 100),
                v => v + "%",
                v => { _config.temperatureOpacity = v / 100.0; _onChanged(); }, ref y);

            AddSliderRow("云层浓度", 0, 100, (int)Math.Round(_config.cloudOpacity * 100),
                v => v + "%",
                v => { _config.cloudOpacity = v / 100.0; _onChanged(); }, ref y);

            AddSliderRow("风场密度", 25, 100, (int)Math.Round(_config.windDensity * 100),
                v => v + "%",
                v => { _config.windDensity = v / 100.0; _onChanged(); }, ref y);

            AddSliderRow("帧率上限", 15, 60, _config.fpsLimit,
                v => v + " FPS",
                v => { _config.fpsLimit = v; _onChanged(); }, ref y);

            // 4. Layers Grid (2 columns)
            AddSectionHeader("图层显示 / 隐藏", ref y);
            var layerDefs = new[]
            {
                new { Key = "dayNight", Label = "昼夜更替效果" },
                new { Key = "cityLights", Label = "夜间城市灯光" },
                new { Key = "temperature", Label = "实时温度分布图" },
                new { Key = "windParticles", Label = "大气环流粒子流线" },
                new { Key = "cloudsAndRain", Label = "云层与降雨效果" },
                new { Key = "riversAndMountains", Label = "主要山川与河流线" },
                new { Key = "geoLabels", Label = "山川河流城市标注" },
                new { Key = "graticule", Label = "经纬线网格" },
                new { Key = "aurora", Label = "南北极极光" },
                new { Key = "iss", Label = "空间站 (ISS & 天宫)" },
                new { Key = "satellites", Label = "实时人造卫星" },
                new { Key = "flights", Label = "实时民航客机" },
                new { Key = "geology", Label = "地质脉动 (地震/自然事件)" },
                new { Key = "oceanCurrents", Label = "全球大洋洋流" },
                new { Key = "airQuality", Label = "全球空气质量 (AQI)" },
                new { Key = "migrationAndRoutes", Label = "候鸟迁徙与海运光缆" },
                new { Key = "moon", Label = "上方实时月相" },
                new { Key = "hud", Label = "右上角时间农历" }
            };

            for (int i = 0; i < layerDefs.Length; i++)
            {
                var def = layerDefs[i];
                int col = i % 2;
                int row = i / 2;
                var field = typeof(LayerConfig).GetField(def.Key);
                CheckBox cb = new CheckBox
                {
                    Text = def.Label,
                    Location = new Point(22 + col * 215, y + row * 25),
                    AutoSize = true,
                    Checked = field != null && (bool)field.GetValue(_config.layers)
                };
                cb.CheckedChanged += (s, e) =>
                {
                    if (field != null) field.SetValue(_config.layers, cb.Checked);
                    _onChanged();
                };
                Controls.Add(cb);
            }
            y += 9 * 25 + 10;

            // 5. Bottom Actions
            CheckBox cbStartup = new CheckBox
            {
                Text = "开机自动启动",
                Location = new Point(22, y + 6),
                AutoSize = true,
                Checked = _getStartup()
            };
            cbStartup.CheckedChanged += (s, e) => _setStartup(cbStartup.Checked);
            Controls.Add(cbStartup);

            Button btnRefresh = new Button
            {
                Text = "立即刷新气象",
                Location = new Point(215, y + 2),
                Size = new Size(110, 30),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.FromArgb(14, 116, 144),
                ForeColor = Color.White
            };
            btnRefresh.FlatAppearance.BorderSize = 0;
            btnRefresh.Click += (s, e) => _onRefreshWeather();
            Controls.Add(btnRefresh);

            Button btnClose = new Button
            {
                Text = "完成",
                Location = new Point(340, y + 2),
                Size = new Size(95, 30),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.FromArgb(51, 65, 85),
                ForeColor = Color.White
            };
            btnClose.FlatAppearance.BorderSize = 0;
            btnClose.Click += (s, e) => Close();
            Controls.Add(btnClose);
        }

        private void AddSectionHeader(string title, ref int y)
        {
            Label lbl = new Label
            {
                Text = title,
                Location = new Point(18, y),
                AutoSize = true,
                ForeColor = Color.FromArgb(125, 211, 252),
                Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Bold)
            };
            Controls.Add(lbl);
            y += 24;
        }

        private void AddSliderRow(
            string title, int min, int max, int initial,
            Func<int, string> format, Action<int> onVal, ref int y)
        {
            Label lbl = new Label { Text = title + "：", Location = new Point(20, y + 4), AutoSize = true };
            TrackBar tb = new TrackBar
            {
                Location = new Point(122, y),
                Width = 240,
                Minimum = min,
                Maximum = max,
                Value = Math.Max(min, Math.Min(max, initial)),
                TickStyle = TickStyle.None,
                AutoSize = false,
                Height = 24
            };
            Label valLbl = new Label
            {
                Text = format(tb.Value),
                Location = new Point(368, y + 4),
                Width = 72,
                TextAlign = ContentAlignment.MiddleRight,
                ForeColor = Color.FromArgb(203, 213, 225)
            };
            tb.Scroll += (s, e) =>
            {
                valLbl.Text = format(tb.Value);
                onVal(tb.Value);
            };
            Controls.Add(lbl);
            Controls.Add(tb);
            Controls.Add(valLbl);
            y += 30;
        }
    }

    public class WallpaperForm : Form
    {
        private WebView2 _webView;
        private NotifyIcon _trayIcon;
        private ContextMenuStrip _trayMenu;
        private Timer _fullscreenTimer;
        private Timer _flightTimer;
        private bool _fetchingFlights;
        private string _latestFlightsJson;
        private AppConfig _config;
        private SettingsDialog _settingsDialog;
        private bool _windowedPreview;
        private bool _webReady;
        private bool _manualPaused;
        private bool _autoPaused;
        private string _configPath;
        private string _distPath;

        private ToolStripMenuItem _miModeFixed;
        private ToolStripMenuItem _miModeRotate;
        private ToolStripMenuItem _miDispWallpaper;
        private ToolStripMenuItem _miDispForeground;
        private ToolStripMenuItem _miManualPause;
        private ToolStripMenuItem _miStartup;
        private ToolStripMenuItem _miMonitorMenu;
        private Dictionary<string, ToolStripMenuItem> _layerItems = new Dictionary<string, ToolStripMenuItem>();
        private List<ToolStripMenuItem> _tzItems = new List<ToolStripMenuItem>();
        private List<ToolStripMenuItem> _speedItems = new List<ToolStripMenuItem>();
        private List<ToolStripMenuItem> _fpsItems = new List<ToolStripMenuItem>();

        private const string StartupRegKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
        private const string StartupAppName = "EarthLiveWallpaper";

        public WallpaperForm(string distPath, bool windowedPreview)
        {
            _distPath = distPath;
            _windowedPreview = windowedPreview;

            string appDataDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "EarthLiveWallpaper");
            Directory.CreateDirectory(appDataDir);
            _configPath = Path.Combine(appDataDir, "config.json");
            _config = LoadConfig();

            Text = "Earth Live Wallpaper";
            BackColor = Color.FromArgb(3, 6, 14);
            ShowInTaskbar = _windowedPreview;

            if (_windowedPreview)
            {
                FormBorderStyle = FormBorderStyle.Sizable;
                StartPosition = FormStartPosition.CenterScreen;
                Size = new Size(1440, 810);
            }
            else
            {
                FormBorderStyle = FormBorderStyle.None;
                StartPosition = FormStartPosition.Manual;
                Bounds = GetTargetScreenBounds();
            }

            _webView = new WebView2();
            _webView.Dock = DockStyle.Fill;
            _webView.DefaultBackgroundColor = Color.FromArgb(3, 6, 14);
            Controls.Add(_webView);

            SetupTrayIcon();

            Load += OnFormLoad;
            FormClosing += OnFormClosing;
        }

        private Rectangle GetTargetScreenBounds()
        {
            var screens = Screen.AllScreens;
            if (_config.monitorIndex == -2)
            {
                return SystemInformation.VirtualScreen;
            }
            if (_config.monitorIndex >= 0 && _config.monitorIndex < screens.Length)
            {
                return screens[_config.monitorIndex].Bounds;
            }
            return Screen.PrimaryScreen.Bounds;
        }

        private Icon CreateGlobeIcon()
        {
            Bitmap bmp = new Bitmap(32, 32);
            using (Graphics g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.Clear(Color.Transparent);
                using (LinearGradientBrush bg = new LinearGradientBrush(
                    new Rectangle(2, 2, 28, 28),
                    Color.FromArgb(56, 189, 248),
                    Color.FromArgb(15, 23, 42),
                    35f))
                {
                    g.FillEllipse(bg, 2, 2, 28, 28);
                }
                using (Pen pen = new Pen(Color.FromArgb(200, 186, 230, 253), 1.5f))
                {
                    g.DrawEllipse(pen, 2, 2, 28, 28);
                    g.DrawEllipse(pen, 9, 2, 14, 28);
                    g.DrawLine(pen, 2, 16, 30, 16);
                }
            }
            return Icon.FromHandle(bmp.GetHicon());
        }

        private bool _allowMenuClose;

        private void SetupTrayIcon()
        {
            _trayMenu = new ContextMenuStrip();
            _trayMenu.Closing += (s, e) =>
            {
                if (e.CloseReason == ToolStripDropDownCloseReason.ItemClicked && !_allowMenuClose)
                {
                    e.Cancel = true;
                }
                _allowMenuClose = false;
            };

            // 0. Open full visual Settings Panel (also triggered by double-clicking tray icon)
            ToolStripMenuItem miOpenSettings = new ToolStripMenuItem("打开后台设置面板...", null, (s, e) =>
            {
                _allowMenuClose = true;
                _trayMenu.Close();
                OpenSettingsDialog();
            });
            miOpenSettings.Font = new Font(miOpenSettings.Font, FontStyle.Bold);
            _trayMenu.Items.Add(miOpenSettings);

            // 1. Monitor Selection submenu (refreshed dynamically when opened)
            _miMonitorMenu = new ToolStripMenuItem("切换显示器");
            KeepSubMenuOpen(_miMonitorMenu);
            _miMonitorMenu.DropDownOpening += (s, e) => PopulateMonitorMenu();
            PopulateMonitorMenu();
            _trayMenu.Items.Add(_miMonitorMenu);

            // 1b. Display Layer Mode (Wallpaper behind icons vs Foreground covering icons)
            ToolStripMenuItem dispMenu = new ToolStripMenuItem("显示层级模式");
            KeepSubMenuOpen(dispMenu);
            _miDispWallpaper = new ToolStripMenuItem("桌面壁纸模式（图标下方）", null, (s, e) =>
            {
                _config.displayMode = "wallpaper";
                ApplyDisplayModeAndMonitor();
                SaveAndPushConfig();
            });
            _miDispForeground = new ToolStripMenuItem("前端显示模式（遮盖桌面图标）", null, (s, e) =>
            {
                _config.displayMode = "foreground";
                ApplyDisplayModeAndMonitor();
                SaveAndPushConfig();
            });
            dispMenu.DropDownItems.Add(_miDispWallpaper);
            dispMenu.DropDownItems.Add(_miDispForeground);
            _trayMenu.Items.Add(dispMenu);

            _trayMenu.Items.Add(new ToolStripSeparator());

            // 2. Rotation Mode
            _miModeFixed = new ToolStripMenuItem("锁定所选时区居中", null, (s, e) =>
            {
                _config.rotationMode = "fixed";
                SaveAndPushConfig();
            });
            _miModeRotate = new ToolStripMenuItem("地球仪自动旋转", null, (s, e) =>
            {
                _config.rotationMode = "rotate";
                SaveAndPushConfig();
            });
            _trayMenu.Items.Add(_miModeFixed);
            _trayMenu.Items.Add(_miModeRotate);

            // Speed submenu
            ToolStripMenuItem speedMenu = new ToolStripMenuItem("旋转速度");
            KeepSubMenuOpen(speedMenu);
            double[] speeds = { 1.0, 2.5, 5.0, 10.0 };
            string[] speedNames = { "极慢 (1.0°/s)", "缓慢 (2.5°/s)", "适中 (5.0°/s)", "较快 (10.0°/s)" };
            for (int i = 0; i < speeds.Length; i++)
            {
                double sp = speeds[i];
                ToolStripMenuItem item = new ToolStripMenuItem(speedNames[i], null, (s, e) =>
                {
                    _config.rotationSpeed = sp;
                    _config.rotationMode = "rotate";
                    SaveAndPushConfig();
                });
                item.Tag = sp;
                _speedItems.Add(item);
                speedMenu.DropDownItems.Add(item);
            }
            _trayMenu.Items.Add(speedMenu);

            // 3. Timezone submenu
            ToolStripMenuItem tzMenu = new ToolStripMenuItem("切换居中时区");
            KeepSubMenuOpen(tzMenu);
            var timezones = new[]
            {
                new { Offset = 8.0, Label = "东八区 UTC+8", Display = "东八区 UTC+8 (北京/上海)" },
                new { Offset = 9.0, Label = "东九区 UTC+9", Display = "东九区 UTC+9 (东京/首尔)" },
                new { Offset = 10.0, Label = "东十区 UTC+10", Display = "东十区 UTC+10 (悉尼)" },
                new { Offset = 5.5, Label = "东五半区 UTC+5:30", Display = "东五半区 UTC+5:30 (新德里)" },
                new { Offset = 3.0, Label = "东三区 UTC+3", Display = "东三区 UTC+3 (莫斯科)" },
                new { Offset = 1.0, Label = "东一区 UTC+1", Display = "东一区 UTC+1 (巴黎/柏林)" },
                new { Offset = 0.0, Label = "零时区 UTC+0", Display = "零时区 UTC+0 (伦敦)" },
                new { Offset = -5.0, Label = "西五区 UTC-5", Display = "西五区 UTC-5 (纽约)" },
                new { Offset = -8.0, Label = "西八区 UTC-8", Display = "西八区 UTC-8 (洛杉矶)" }
            };
            foreach (var tz in timezones)
            {
                var captured = tz;
                ToolStripMenuItem item = new ToolStripMenuItem(captured.Display, null, (s, e) =>
                {
                    _config.timezoneOffset = captured.Offset;
                    _config.timezoneLabel = captured.Label;
                    _config.rotationMode = "fixed";
                    SaveAndPushConfig();
                });
                item.Tag = captured.Offset;
                _tzItems.Add(item);
                tzMenu.DropDownItems.Add(item);
            }
            _trayMenu.Items.Add(tzMenu);

            _trayMenu.Items.Add(new ToolStripSeparator());

            // 4. Layers submenu
            ToolStripMenuItem layerMenu = new ToolStripMenuItem("图层显示 / 隐藏");
            KeepSubMenuOpen(layerMenu);
            AddLayerToggle(layerMenu, "dayNight", "昼夜更替效果");
            AddLayerToggle(layerMenu, "cityLights", "夜间城市灯光");
            AddLayerToggle(layerMenu, "temperature", "实时温度分布图");
            AddLayerToggle(layerMenu, "windParticles", "大气环流粒子流线");
            AddLayerToggle(layerMenu, "cloudsAndRain", "云层与降雨效果");
            AddLayerToggle(layerMenu, "riversAndMountains", "主要山川与河流线");
            AddLayerToggle(layerMenu, "geoLabels", "山川河流城市标注");
            AddLayerToggle(layerMenu, "graticule", "经纬线网格");
            AddLayerToggle(layerMenu, "aurora", "南北极极光");
            AddLayerToggle(layerMenu, "iss", "空间站轨道 (ISS & 天宫)");
            AddLayerToggle(layerMenu, "satellites", "实时人造卫星 (北斗/GPS/气象/星链)");
            AddLayerToggle(layerMenu, "flights", "实时民航客机");
            AddLayerToggle(layerMenu, "geology", "实时地震/板块/自然事件");
            AddLayerToggle(layerMenu, "oceanCurrents", "全球大洋洋流");
            AddLayerToggle(layerMenu, "airQuality", "全球实时空气质量 (AQI/PM2.5)");
            AddLayerToggle(layerMenu, "migrationAndRoutes", "候鸟迁徙与海运/海底光缆");
            AddLayerToggle(layerMenu, "moon", "上方实时月相");
            AddLayerToggle(layerMenu, "hud", "右上角时间与农历");
            layerMenu.DropDownItems.Add(new ToolStripSeparator());
            layerMenu.DropDownItems.Add(new ToolStripMenuItem("全部图层开启", null, (s, e) =>
            {
                _config.layers = new LayerConfig();
                _config.layers.satellites = true;
                _config.layers.flights = true;
                _config.layers.geology = true;
                _config.layers.oceanCurrents = true;
                _config.layers.airQuality = true;
                _config.layers.migrationAndRoutes = true;
                SaveAndPushConfig();
            }));
            layerMenu.DropDownItems.Add(new ToolStripMenuItem("纯净地理昼夜预设", null, (s, e) =>
            {
                _config.layers.dayNight = true;
                _config.layers.cityLights = true;
                _config.layers.temperature = false;
                _config.layers.windParticles = false;
                _config.layers.cloudsAndRain = true;
                _config.layers.riversAndMountains = true;
                _config.layers.geoLabels = true;
                _config.layers.graticule = false;
                _config.layers.aurora = true;
                _config.layers.iss = false;
                _config.layers.satellites = false;
                _config.layers.flights = false;
                _config.layers.geology = false;
                _config.layers.oceanCurrents = false;
                _config.layers.airQuality = false;
                _config.layers.migrationAndRoutes = false;
                _config.layers.moon = true;
                _config.layers.hud = true;
                SaveAndPushConfig();
            }));
            _trayMenu.Items.Add(layerMenu);

            // 5. FPS Limit
            ToolStripMenuItem fpsMenu = new ToolStripMenuItem("帧率上限 (节能)");
            KeepSubMenuOpen(fpsMenu);
            int[] fpsList = { 20, 30, 60 };
            string[] fpsLabels = { "20 FPS (极致省电)", "30 FPS (推荐平衡)", "60 FPS (极致丝滑)" };
            for (int i = 0; i < fpsList.Length; i++)
            {
                int f = fpsList[i];
                ToolStripMenuItem item = new ToolStripMenuItem(fpsLabels[i], null, (s, e) =>
                {
                    _config.fpsLimit = f;
                    SaveAndPushConfig();
                });
                item.Tag = f;
                _fpsItems.Add(item);
                fpsMenu.DropDownItems.Add(item);
            }
            _trayMenu.Items.Add(fpsMenu);

            _trayMenu.Items.Add(new ToolStripSeparator());

            // 6. Actions
            _trayMenu.Items.Add(new ToolStripMenuItem("立即刷新实时气象", null, (s, e) => TriggerWeatherRefresh()));

            _miManualPause = new ToolStripMenuItem("暂停渲染", null, (s, e) =>
            {
                _manualPaused = !_manualPaused;
                SyncPauseState();
                SyncMenuChecks();
            });
            _trayMenu.Items.Add(_miManualPause);

            _miStartup = new ToolStripMenuItem("开机自动启动", null, (s, e) =>
            {
                SetStartup(!IsStartupEnabled());
                SyncMenuChecks();
            });
            _trayMenu.Items.Add(_miStartup);

            _trayMenu.Items.Add(new ToolStripSeparator());

            _trayMenu.Items.Add(new ToolStripMenuItem("退出并恢复原桌面", null, (s, e) =>
            {
                _allowMenuClose = true;
                _trayMenu.Close();
                Close();
            }));

            _trayIcon = new NotifyIcon();
            _trayIcon.Icon = CreateGlobeIcon();
            _trayIcon.Text = "地球昼夜实时动态壁纸（双击打开设置）";
            _trayIcon.ContextMenuStrip = _trayMenu;
            _trayIcon.DoubleClick += (s, e) => OpenSettingsDialog();
            _trayIcon.Visible = true;

            SyncMenuChecks();
        }

        private void KeepSubMenuOpen(ToolStripMenuItem menuItem)
        {
            menuItem.DropDown.Closing += (s, e) =>
            {
                if (e.CloseReason == ToolStripDropDownCloseReason.ItemClicked && !_allowMenuClose)
                {
                    e.Cancel = true;
                }
            };
        }

        private void PopulateMonitorMenu()
        {
            _miMonitorMenu.DropDownItems.Clear();
            var screens = Screen.AllScreens;
            for (int i = 0; i < screens.Length; i++)
            {
                int idx = i;
                var sc = screens[i];
                string tag = sc.Primary ? "主屏" : "扩展屏";
                string text = string.Format("显示器 {0} ({1} · {2}×{3})", i + 1, tag, sc.Bounds.Width, sc.Bounds.Height);
                ToolStripMenuItem item = new ToolStripMenuItem(text, null, (s, e) =>
                {
                    _config.monitorIndex = idx;
                    ApplyDisplayModeAndMonitor();
                    SaveAndPushConfig();
                });
                item.Checked = (_config.monitorIndex == idx) || (_config.monitorIndex == -1 && sc.Primary);
                _miMonitorMenu.DropDownItems.Add(item);
            }

            _miMonitorMenu.DropDownItems.Add(new ToolStripSeparator());
            ToolStripMenuItem spanItem = new ToolStripMenuItem("跨越所有显示器平铺", null, (s, e) =>
            {
                _config.monitorIndex = -2;
                ApplyDisplayModeAndMonitor();
                SaveAndPushConfig();
            });
            spanItem.Checked = (_config.monitorIndex == -2);
            _miMonitorMenu.DropDownItems.Add(spanItem);
        }

        private void OpenSettingsDialog()
        {
            if (_settingsDialog != null && !_settingsDialog.IsDisposed)
            {
                _settingsDialog.Activate();
                return;
            }
            _settingsDialog = new SettingsDialog(
                _config,
                () => SaveAndPushConfig(),
                () => ApplyDisplayModeAndMonitor(),
                () => TriggerWeatherRefresh(),
                () => IsStartupEnabled(),
                (enabled) => { SetStartup(enabled); SyncMenuChecks(); });
            _settingsDialog.Show();
            _settingsDialog.Activate();
        }

        private void TriggerWeatherRefresh()
        {
            if (_webReady && _webView.CoreWebView2 != null)
            {
                _webView.CoreWebView2.ExecuteScriptAsync("window.refreshWallpaperWeather && window.refreshWallpaperWeather();");
            }
        }

        private void AddLayerToggle(ToolStripMenuItem parent, string key, string label)
        {
            ToolStripMenuItem item = new ToolStripMenuItem(label, null, (s, e) =>
            {
                bool current = GetLayerValue(key);
                SetLayerValue(key, !current);
                SaveAndPushConfig();
            });
            _layerItems[key] = item;
            parent.DropDownItems.Add(item);
        }

        private bool GetLayerValue(string key)
        {
            var field = typeof(LayerConfig).GetField(key);
            return field != null && (bool)field.GetValue(_config.layers);
        }

        private void SetLayerValue(string key, bool value)
        {
            var field = typeof(LayerConfig).GetField(key);
            if (field != null) field.SetValue(_config.layers, value);
        }

        private void SyncMenuChecks()
        {
            _miModeFixed.Checked = _config.rotationMode == "fixed";
            _miModeRotate.Checked = _config.rotationMode == "rotate";
            _miDispWallpaper.Checked = _config.displayMode != "foreground";
            _miDispForeground.Checked = _config.displayMode == "foreground";
            _miManualPause.Checked = _manualPaused;
            _miStartup.Checked = IsStartupEnabled();

            foreach (var item in _tzItems)
                item.Checked = Math.Abs((double)item.Tag - _config.timezoneOffset) < 0.01;

            foreach (var item in _speedItems)
                item.Checked = Math.Abs((double)item.Tag - _config.rotationSpeed) < 0.01;

            foreach (var item in _fpsItems)
                item.Checked = (int)item.Tag == _config.fpsLimit;

            foreach (var kv in _layerItems)
                kv.Value.Checked = GetLayerValue(kv.Key);
        }

        private async void OnFormLoad(object sender, EventArgs e)
        {
            if (!_windowedPreview)
            {
                ApplyDisplayModeAndMonitor(false);
            }

            try
            {
                string userDataDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "EarthLiveWallpaper",
                    "WebView2Data");
                Directory.CreateDirectory(userDataDir);

                var env = await CoreWebView2Environment.CreateAsync(null, userDataDir);
                await _webView.EnsureCoreWebView2Async(env);

                _webView.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
                _webView.CoreWebView2.Settings.IsStatusBarEnabled = false;
                _webView.CoreWebView2.Settings.IsZoomControlEnabled = false;

                _webView.CoreWebView2.SetVirtualHostNameToFolderMapping(
                    "earth.local",
                    _distPath,
                    CoreWebView2HostResourceAccessKind.Allow);

                _webView.CoreWebView2.WebMessageReceived += (s, args) =>
                {
                    _webReady = true;
                    PushConfigToWeb();
                    if (_config.layers.flights)
                    {
                        if (!string.IsNullOrEmpty(_latestFlightsJson))
                        {
                            PushFlightsToWeb(_latestFlightsJson);
                        }
                        FetchFlightsAsync();
                    }
                };

                _webView.CoreWebView2.Navigate("https://earth.local/index.html");
            }
            catch (Exception ex)
            {
                MessageBox.Show("初始化 WebView2 失败: " + ex.Message, "Earth Live Wallpaper", MessageBoxButtons.OK, MessageBoxIcon.Error);
                Close();
                return;
            }

            _fullscreenTimer = new Timer();
            _fullscreenTimer.Interval = 2000;
            _fullscreenTimer.Tick += (s, args) => CheckFullscreenAutoPause();
            _fullscreenTimer.Start();

            // Background native flight fetcher (bypasses browser CORS restrictions cleanly)
            _flightTimer = new Timer();
            _flightTimer.Interval = 90000; // Refresh live ADS-B flights every 90 seconds
            _flightTimer.Tick += (s, args) =>
            {
                if (_config.layers.flights && !_config.paused)
                {
                    FetchFlightsAsync();
                }
            };
            _flightTimer.Start();
        }

        private void FetchFlightsAsync()
        {
            if (_fetchingFlights) return;
            _fetchingFlights = true;

            Task.Run(() =>
            {
                try
                {
                    ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; // TLS 1.2
                    var hubs = new double[][]
                    {
                        new double[] { 35.0, 116.0 },  // North/East China
                        new double[] { 23.0, 114.0 },  // South China / HK / Taiwan
                        new double[] { 30.5, 104.0 },  // West China
                        new double[] { 35.7, 139.7 },  // Japan / Korea
                        new double[] { 13.7, 100.5 },  // Southeast Asia
                        new double[] { -33.8, 151.2 }, // Australia
                        new double[] { 25.2, 55.3 },   // Middle East / India
                        new double[] { 50.1, 8.7 },    // Central Europe
                        new double[] { 51.5, -0.1 },   // UK / West Europe
                        new double[] { 40.7, -74.0 },  // US East
                        new double[] { 34.0, -118.2 }, // US West
                        new double[] { -23.5, -46.6 }  // South America
                    };

                    var seen = new HashSet<string>();
                    var collected = new List<Dictionary<string, object>>();
                    var syncLock = new object();

                    Parallel.ForEach(hubs, new ParallelOptions { MaxDegreeOfParallelism = 6 }, hub =>
                    {
                        try
                        {
                            string url = string.Format(
                                System.Globalization.CultureInfo.InvariantCulture,
                                "https://api.adsb.lol/v2/point/{0:0.0}/{1:0.0}/250",
                                hub[0], hub[1]);
                            HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                            req.Timeout = 9000;
                            req.ReadWriteTimeout = 9000;
                            req.UserAgent = "EarthLiveWallpaper/1.0";

                            string body;
                            using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                            using (StreamReader sr = new StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                            {
                                body = sr.ReadToEnd();
                            }

                            var ser = new JavaScriptSerializer { MaxJsonLength = 8 * 1024 * 1024 };
                            var root = ser.DeserializeObject(body) as Dictionary<string, object>;
                            if (root == null || !root.ContainsKey("ac")) return;
                            var acArr = root["ac"] as object[];
                            if (acArr == null) return;

                            var localBatch = new List<Dictionary<string, object>>();
                            foreach (var obj in acArr)
                            {
                                var item = obj as Dictionary<string, object>;
                                if (item == null) continue;
                                if (!item.ContainsKey("hex") || !item.ContainsKey("lat") || !item.ContainsKey("lon")) continue;

                                string hex = Convert.ToString(item["hex"]);
                                if (string.IsNullOrEmpty(hex)) continue;

                                double lat, lon;
                                if (!TryToDouble(item["lat"], out lat) || !TryToDouble(item["lon"], out lon)) continue;

                                double altFt = 0;
                                if (item.ContainsKey("alt_baro")) TryToDouble(item["alt_baro"], out altFt);
                                if (altFt < 3500) continue; // Airborne cruising flights only

                                double gsKnots = 0;
                                if (item.ContainsKey("gs")) TryToDouble(item["gs"], out gsKnots);
                                if (gsKnots < 150) continue;

                                double track = 0;
                                if (item.ContainsKey("track")) TryToDouble(item["track"], out track);

                                string callsign = item.ContainsKey("flight") ? Convert.ToString(item["flight"]).Trim() : "";
                                if (string.IsNullOrEmpty(callsign)) callsign = hex.ToUpperInvariant();

                                var plane = new Dictionary<string, object>();
                                plane["icao24"] = hex;
                                plane["callsign"] = callsign;
                                plane["country"] = "";
                                plane["lat"] = lat;
                                plane["lon"] = lon;
                                plane["altitudeM"] = Math.Round(altFt * 0.3048);
                                plane["velocityMs"] = Math.Round(gsKnots * 0.514444, 1);
                                plane["headingDeg"] = Math.Round(track, 1);
                                localBatch.Add(plane);
                            }

                            lock (syncLock)
                            {
                                foreach (var plane in localBatch)
                                {
                                    string hex = (string)plane["icao24"];
                                    if (seen.Add(hex) && collected.Count < 1400)
                                    {
                                        collected.Add(plane);
                                    }
                                }
                            }
                        }
                        catch { }
                    });

                    if (collected.Count > 0)
                    {
                        var outSer = new JavaScriptSerializer { MaxJsonLength = 8 * 1024 * 1024 };
                        string json = outSer.Serialize(collected);
                        _latestFlightsJson = json;
                        if (!IsDisposed && IsHandleCreated)
                        {
                            BeginInvoke((Action)(() => PushFlightsToWeb(json)));
                        }
                    }
                }
                catch { }
                finally
                {
                    _fetchingFlights = false;
                }
            });
        }

        private static bool TryToDouble(object val, out double result)
        {
            result = 0;
            if (val == null) return false;
            if (val is double) { result = (double)val; return true; }
            if (val is int) { result = (int)val; return true; }
            if (val is long) { result = (long)val; return true; }
            if (val is decimal) { result = (double)(decimal)val; return true; }
            return double.TryParse(Convert.ToString(val), System.Globalization.NumberStyles.Any,
                System.Globalization.CultureInfo.InvariantCulture, out result);
        }

        private void PushFlightsToWeb(string json)
        {
            if (!_webReady || _webView == null || _webView.CoreWebView2 == null) return;
            _webView.CoreWebView2.ExecuteScriptAsync(
                "window.receiveLiveFlights && window.receiveLiveFlights(" + json + ", 'adsb-lol');");
        }

        private IntPtr _workerW = IntPtr.Zero;
        private bool _isAttachedToWorkerW = false;

        private void ApplyDisplayModeAndMonitor(bool invalidateOld = true)
        {
            if (_windowedPreview)
            {
                MoveToSelectedMonitor(false);
                return;
            }

            if (_config.displayMode == "foreground")
            {
                if (_isAttachedToWorkerW)
                {
                    NativeMethods.SetParent(Handle, IntPtr.Zero);
                    _isAttachedToWorkerW = false;
                    if (_workerW != IntPtr.Zero)
                    {
                        NativeMethods.InvalidateRect(_workerW, IntPtr.Zero, true);
                    }
                }

                Rectangle target = GetTargetScreenBounds();
                FormBorderStyle = FormBorderStyle.None;
                NativeMethods.SetWindowPos(
                    Handle,
                    IntPtr.Zero,
                    target.X,
                    target.Y,
                    target.Width,
                    target.Height,
                    NativeMethods.SWP_SHOWWINDOW);
                BringToFront();
                Activate();

                // Ensure foreground mode is never stuck in auto-pause
                if (_autoPaused)
                {
                    _autoPaused = false;
                    SyncPauseState();
                }
            }
            else
            {
                if (!_isAttachedToWorkerW)
                {
                    _workerW = NativeMethods.GetDesktopWorkerW();
                    if (_workerW != IntPtr.Zero)
                    {
                        NativeMethods.SetParent(Handle, _workerW);
                        _isAttachedToWorkerW = true;
                    }
                }
                MoveToSelectedMonitor(invalidateOld);
            }
        }

        private void MoveToSelectedMonitor(bool invalidateOld = true)
        {
            Rectangle target = GetTargetScreenBounds();
            if (_windowedPreview)
            {
                Location = new Point(
                    target.X + Math.Max(0, (target.Width - Width) / 2),
                    target.Y + Math.Max(0, (target.Height - Height) / 2));
                return;
            }

            int originX = SystemInformation.VirtualScreen.X;
            int originY = SystemInformation.VirtualScreen.Y;
            NativeMethods.RECT wr;
            if (_workerW != IntPtr.Zero && NativeMethods.GetWindowRect(_workerW, out wr))
            {
                originX = wr.Left;
                originY = wr.Top;
            }

            int relX = target.X - originX;
            int relY = target.Y - originY;

            NativeMethods.SetWindowPos(
                Handle,
                IntPtr.Zero,
                relX,
                relY,
                target.Width,
                target.Height,
                NativeMethods.SWP_NOZORDER | NativeMethods.SWP_NOACTIVATE | NativeMethods.SWP_SHOWWINDOW);

            if (invalidateOld && _workerW != IntPtr.Zero)
            {
                NativeMethods.InvalidateRect(_workerW, IntPtr.Zero, true);
            }
        }

        private void CheckFullscreenAutoPause()
        {
            if (_windowedPreview || _config.displayMode == "foreground") return;
            int state;
            if (NativeMethods.SHQueryUserNotificationState(out state) == 0)
            {
                bool shouldPause = (state == 2 || state == 3 || state == 4);
                if (shouldPause != _autoPaused)
                {
                    _autoPaused = shouldPause;
                    SyncPauseState();
                }
            }
        }

        private void SyncPauseState()
        {
            bool effectivePause = _manualPaused || _autoPaused;
            _config.paused = effectivePause;
            if (_webReady && _webView.CoreWebView2 != null)
            {
                string js = string.Format("window.setWallpaperPaused && window.setWallpaperPaused({0});", effectivePause ? "true" : "false");
                _webView.CoreWebView2.ExecuteScriptAsync(js);
            }
        }

        private void SaveAndPushConfig()
        {
            SyncMenuChecks();
            try
            {
                var ser = new JavaScriptSerializer();
                File.WriteAllText(_configPath, ser.Serialize(_config), Encoding.UTF8);
            }
            catch { }
            PushConfigToWeb();
            if (_config.layers.flights && string.IsNullOrEmpty(_latestFlightsJson))
            {
                FetchFlightsAsync();
            }
        }

        private void PushConfigToWeb()
        {
            if (!_webReady || _webView.CoreWebView2 == null) return;
            var ser = new JavaScriptSerializer();
            string json = ser.Serialize(_config);
            _webView.CoreWebView2.ExecuteScriptAsync("window.applyWallpaperConfig && window.applyWallpaperConfig(" + json + ");");
        }

        private AppConfig LoadConfig()
        {
            try
            {
                if (File.Exists(_configPath))
                {
                    var ser = new JavaScriptSerializer();
                    string text = File.ReadAllText(_configPath, Encoding.UTF8);
                    AppConfig loaded = ser.Deserialize<AppConfig>(text);
                    if (loaded != null)
                    {
                        if (loaded.layers == null) loaded.layers = new LayerConfig();
                        loaded.paused = false;
                        return loaded;
                    }
                }
            }
            catch { }
            return new AppConfig();
        }

        private bool IsStartupEnabled()
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(StartupRegKey, false))
                {
                    return key != null && key.GetValue(StartupAppName) != null;
                }
            }
            catch { return false; }
        }

        private void SetStartup(bool enable)
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(StartupRegKey, true))
                {
                    if (key == null) return;
                    if (!enable)
                    {
                        key.DeleteValue(StartupAppName, false);
                    }
                    else
                    {
                        key.SetValue(StartupAppName, "\"" + Application.ExecutablePath + "\"");
                    }
                }
            }
            catch { }
        }

        private void OnFormClosing(object sender, FormClosingEventArgs e)
        {
            if (_settingsDialog != null && !_settingsDialog.IsDisposed) _settingsDialog.Close();
            if (_fullscreenTimer != null) _fullscreenTimer.Stop();
            if (_flightTimer != null) _flightTimer.Stop();
            if (_trayIcon != null)
            {
                _trayIcon.Visible = false;
                _trayIcon.Dispose();
            }

            if (!_windowedPreview)
            {
                NativeMethods.SetParent(Handle, IntPtr.Zero);
                NativeMethods.SystemParametersInfo(NativeMethods.SPI_SETDESKWALLPAPER, 0, null, NativeMethods.SPIF_SENDCHANGE);
            }
        }
    }

    static class Program
    {
        [STAThread]
        static void Main(string[] args)
        {
            try
            {
                NativeMethods.SetProcessDpiAwarenessContext(new IntPtr(-4));
            }
            catch
            {
                NativeMethods.SetProcessDPIAware();
            }

            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            bool windowed = false;
            foreach (string a in args)
            {
                if (a.Equals("--window", StringComparison.OrdinalIgnoreCase) ||
                    a.Equals("-w", StringComparison.OrdinalIgnoreCase))
                {
                    windowed = true;
                }
            }

            string exeDir = AppDomain.CurrentDomain.BaseDirectory;
            string distPath = Path.Combine(exeDir, "dist");
            if (!Directory.Exists(distPath))
            {
                string parentDist = Path.GetFullPath(Path.Combine(exeDir, "..", "dist"));
                if (Directory.Exists(parentDist)) distPath = parentDist;
            }

            if (!File.Exists(Path.Combine(distPath, "index.html")))
            {
                MessageBox.Show(
                    "未找到前端资源目录 dist/index.html，请先运行 npm run build。",
                    "Earth Live Wallpaper",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error);
                return;
            }

            Application.Run(new WallpaperForm(distPath, windowed));
        }
    }
}
