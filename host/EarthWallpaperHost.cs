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
        public bool birdMigration = false;
        public bool subseaAndShipping = false;
        public bool population = false;
        public bool wildlife = false;
        public bool countryGdp = false;
        public bool minerals = false;
        public bool agricultureAndFishery = false;
        public bool civilizations = false;
        public bool humanGroups = false;
        public bool religions = false;
        public bool industries = false;
        public bool tourism = false;
        public bool chunyun = false;
        public bool worldCuisine = false;
        public bool transport = false;
        public bool britishCommonwealth = false;
        public bool worldLanguages = false;
        public bool precipitationContours = false;
        public bool moon = true;
        public bool hud = true;
    }

    public class LayerGroupDef
    {
        public string TitleKey;
        public string[] Keys;
        public LayerGroupDef(string titleKey, params string[] keys)
        {
            TitleKey = titleKey;
            Keys = keys;
        }
    }

    public static class LayerCatalog
    {
        public static readonly LayerGroupDef[] Groups = new[]
        {
            new LayerGroupDef("cat.base", "dayNight", "cityLights", "riversAndMountains", "geoLabels", "graticule"),
            new LayerGroupDef("cat.weather", "temperature", "windParticles", "cloudsAndRain", "precipitationContours", "aurora", "moon", "hud"),
            new LayerGroupDef("cat.live", "iss", "satellites", "flights", "geology", "airQuality"),
            new LayerGroupDef("cat.ecology", "oceanCurrents", "birdMigration", "wildlife", "minerals", "agricultureAndFishery"),
            new LayerGroupDef("cat.humanity", "civilizations", "humanGroups", "religions", "worldLanguages", "britishCommonwealth", "worldCuisine"),
            new LayerGroupDef("cat.economy", "population", "countryGdp", "industries", "subseaAndShipping", "transport", "tourism", "chunyun")
        };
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
        /// <summary>UI language code (e.g. "en", "zh-CN", "zh-TW", "de", "fr", "es", "ja", "ko", "ar", "ru", ...)</summary>
        public string language = "en";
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

        [DllImport("user32.dll")]
        [return: MarshalAs(UnmanagedType.Bool)]
        public static extern bool IsWindow(IntPtr hWnd);

        [DllImport("user32.dll", ExactSpelling = true, CharSet = CharSet.Auto)]
        public static extern IntPtr GetParent(IntPtr hWnd);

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
        private Action _onLanguageChanged;

        public SettingsDialog(
            AppConfig config,
            Action onChanged,
            Action onMonitorChanged,
            Action onRefreshWeather,
            Func<bool> getStartup,
            Action<bool> setStartup,
            Action onLanguageChanged)
        {
            _config = config;
            _onChanged = onChanged;
            _onMonitorChanged = onMonitorChanged;
            _onRefreshWeather = onRefreshWeather;
            _getStartup = getStartup;
            _setStartup = setStartup;
            _onLanguageChanged = onLanguageChanged;

            Text = T("win.title");
            StartPosition = FormStartPosition.CenterScreen;
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = false;
            TopMost = true;
            RightToLeft = I18n.IsRtl(_config.language) ? RightToLeft.Yes : RightToLeft.No;
            Size = new Size(576, 920);
            BackColor = Color.FromArgb(15, 23, 42);
            ForeColor = Color.FromArgb(241, 245, 249);
            Font = new Font("Microsoft YaHei UI", 9.5f);

            BuildUI();
        }

        private string T(string key)
        {
            return I18n.T(_config.language, key);
        }

        private void BuildUI()
        {
            int y = 16;

            // 1. Language & Monitor Selection
            AddSectionHeader(T("sec.display"), ref y);

            Label lblLang = new Label { Text = T("lbl.language"), Location = new Point(20, y + 4), AutoSize = true, UseMnemonic = false };
            ComboBox cbLang = new ComboBox
            {
                Location = new Point(176, y),
                Width = 360,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            int selectedLangIdx = 0;
            for (int i = 0; i < I18n.Languages.Length; i++)
            {
                cbLang.Items.Add(I18n.Languages[i].NativeName);
                if (string.Equals(I18n.Languages[i].Code, _config.language, StringComparison.OrdinalIgnoreCase))
                {
                    selectedLangIdx = i;
                }
            }
            cbLang.SelectedIndex = selectedLangIdx;
            cbLang.SelectedIndexChanged += (s, e) =>
            {
                if (cbLang.SelectedIndex >= 0 && cbLang.SelectedIndex < I18n.Languages.Length)
                {
                    string nextLang = I18n.Languages[cbLang.SelectedIndex].Code;
                    if (!string.Equals(_config.language, nextLang, StringComparison.OrdinalIgnoreCase))
                    {
                        _config.language = nextLang;
                        _onLanguageChanged();
                    }
                }
            };
            Controls.Add(lblLang);
            Controls.Add(cbLang);
            y += 34;

            Label lblMon = new Label { Text = T("lbl.monitor"), Location = new Point(20, y + 4), AutoSize = true, UseMnemonic = false };
            ComboBox cbMon = new ComboBox
            {
                Location = new Point(176, y),
                Width = 360,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            var screens = Screen.AllScreens;
            int selectedMonCombo = 0;
            for (int i = 0; i < screens.Length; i++)
            {
                var sc = screens[i];
                string tag = sc.Primary ? T("mon.primary") : T("mon.ext");
                cbMon.Items.Add(string.Format(T("mon.fmt"), i + 1, tag, sc.Bounds.Width, sc.Bounds.Height));
                if (_config.monitorIndex == i || (_config.monitorIndex == -1 && sc.Primary))
                {
                    selectedMonCombo = i;
                }
            }
            cbMon.Items.Add(T("mon.span"));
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

            Label lblDisp = new Label { Text = T("lbl.dispMode"), Location = new Point(20, y + 4), AutoSize = true, UseMnemonic = false };
            ComboBox cbDisp = new ComboBox
            {
                Location = new Point(176, y),
                Width = 360,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            cbDisp.Items.AddRange(new object[] { T("opt.wallpaper"), T("opt.foreground") });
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
            AddSectionHeader(T("sec.view"), ref y);
            Label lblMode = new Label { Text = T("lbl.mode"), Location = new Point(20, y + 4), AutoSize = true, UseMnemonic = false };
            ComboBox cbMode = new ComboBox
            {
                Location = new Point(176, y),
                Width = 360,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            cbMode.Items.AddRange(new object[] { T("opt.fixed"), T("opt.rotate") });
            cbMode.SelectedIndex = _config.rotationMode == "rotate" ? 1 : 0;
            cbMode.SelectedIndexChanged += (s, e) =>
            {
                _config.rotationMode = cbMode.SelectedIndex == 1 ? "rotate" : "fixed";
                _onChanged();
            };
            Controls.Add(lblMode);
            Controls.Add(cbMode);
            y += 34;

            Label lblTz = new Label { Text = T("lbl.tz"), Location = new Point(20, y + 4), AutoSize = true, UseMnemonic = false };
            ComboBox cbTz = new ComboBox
            {
                Location = new Point(176, y),
                Width = 360,
                DropDownStyle = ComboBoxStyle.DropDownList
            };
            bool isZhLang = _config.language == "zh-CN" || _config.language == "zh-TW";
            var tzs = new[]
            {
                new { Offset = 8.0, Label = "东八区 UTC+8", Zh = "东八区 UTC+8 (北京/上海)", Intl = "UTC+8 (Beijing / Shanghai)" },
                new { Offset = 9.0, Label = "东九区 UTC+9", Zh = "东九区 UTC+9 (东京/首尔)", Intl = "UTC+9 (Tokyo / Seoul)" },
                new { Offset = 10.0, Label = "东十区 UTC+10", Zh = "东十区 UTC+10 (悉尼)", Intl = "UTC+10 (Sydney)" },
                new { Offset = 5.5, Label = "东五半区 UTC+5:30", Zh = "东五半区 UTC+5:30 (新德里)", Intl = "UTC+5:30 (New Delhi)" },
                new { Offset = 3.0, Label = "东三区 UTC+3", Zh = "东三区 UTC+3 (莫斯科)", Intl = "UTC+3 (Moscow)" },
                new { Offset = 1.0, Label = "东一区 UTC+1", Zh = "东一区 UTC+1 (巴黎/柏林)", Intl = "UTC+1 (Paris / Berlin)" },
                new { Offset = 0.0, Label = "零时区 UTC+0", Zh = "零时区 UTC+0 (伦敦)", Intl = "UTC+0 (London)" },
                new { Offset = -5.0, Label = "西五区 UTC-5", Zh = "西五区 UTC-5 (纽约)", Intl = "UTC-5 (New York)" },
                new { Offset = -8.0, Label = "西八区 UTC-8", Zh = "西八区 UTC-8 (洛杉矶)", Intl = "UTC-8 (Los Angeles)" }
            };
            int tzIdx = 0;
            for (int i = 0; i < tzs.Length; i++)
            {
                cbTz.Items.Add(isZhLang ? tzs[i].Zh : tzs[i].Intl);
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

            AddSliderRow(T("lbl.speed"), 5, 120, (int)Math.Round(_config.rotationSpeed * 10),
                v => string.Format("{0:0.0}°/s", v / 10.0),
                v => { _config.rotationSpeed = v / 10.0; _onChanged(); }, ref y);

            // 3. Visual Sliders
            AddSectionHeader(T("sec.weather"), ref y);
            AddSliderRow(T("lbl.tempOp"), 0, 80, (int)Math.Round(_config.temperatureOpacity * 100),
                v => v + "%",
                v => { _config.temperatureOpacity = v / 100.0; _onChanged(); }, ref y);

            AddSliderRow(T("lbl.cloudOp"), 0, 100, (int)Math.Round(_config.cloudOpacity * 100),
                v => v + "%",
                v => { _config.cloudOpacity = v / 100.0; _onChanged(); }, ref y);

            AddSliderRow(T("lbl.windDen"), 25, 100, (int)Math.Round(_config.windDensity * 100),
                v => v + "%",
                v => { _config.windDensity = v / 100.0; _onChanged(); }, ref y);

            AddSliderRow(T("lbl.fps"), 15, 60, _config.fpsLimit,
                v => v + " FPS",
                v => { _config.fpsLimit = v; _onChanged(); }, ref y);

            // 4. Layers Grid (6 Categorized Sections with horizontal divider lines, no scrollbar)
            AddSectionHeader(T("sec.layers"), ref y);
            Panel layerPanel = new Panel
            {
                Location = new Point(16, y),
                Width = 528,
                AutoScroll = false,
                BackColor = Color.FromArgb(19, 29, 52),
                BorderStyle = BorderStyle.FixedSingle
            };

            int py = 10;
            for (int g = 0; g < LayerCatalog.Groups.Length; g++)
            {
                var grp = LayerCatalog.Groups[g];
                if (g > 0)
                {
                    Panel sep = new Panel
                    {
                        Location = new Point(10, py + 4),
                        Size = new Size(506, 1),
                        BackColor = Color.FromArgb(51, 65, 85)
                    };
                    layerPanel.Controls.Add(sep);
                    py += 12;
                }

                Label grpLbl = new Label
                {
                    Text = T(grp.TitleKey),
                    UseMnemonic = false,
                    Location = new Point(10, py),
                    AutoSize = true,
                    ForeColor = Color.FromArgb(147, 197, 253),
                    Font = new Font("Microsoft YaHei UI", 9.0f, FontStyle.Bold)
                };
                layerPanel.Controls.Add(grpLbl);
                py += 24;

                for (int i = 0; i < grp.Keys.Length; i++)
                {
                    string key = grp.Keys[i];
                    int col = i % 2;
                    int row = i / 2;
                    var field = typeof(LayerConfig).GetField(key);
                    CheckBox cb = new CheckBox
                    {
                        Text = T("layer." + key),
                        UseMnemonic = false,
                        Location = new Point(12 + col * 256, py + row * 26),
                        AutoSize = true,
                        Checked = field != null && (bool)field.GetValue(_config.layers)
                    };
                    cb.CheckedChanged += (s, e) =>
                    {
                        if (field != null) field.SetValue(_config.layers, cb.Checked);
                        _onChanged();
                    };
                    layerPanel.Controls.Add(cb);
                }

                int grpRows = (grp.Keys.Length + 1) / 2;
                py += grpRows * 26 + 8;
            }

            layerPanel.Height = py + 6;
            Controls.Add(layerPanel);
            y += layerPanel.Height + 14;

            // 5. Bottom Actions
            CheckBox cbStartup = new CheckBox
            {
                Text = T("tray.startup"),
                Location = new Point(22, y + 6),
                AutoSize = true,
                Checked = _getStartup()
            };
            cbStartup.CheckedChanged += (s, e) => _setStartup(cbStartup.Checked);
            Controls.Add(cbStartup);

            Button btnRefresh = new Button
            {
                Text = T("btn.refresh"),
                Location = new Point(286, y + 2),
                Size = new Size(138, 30),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.FromArgb(14, 116, 144),
                ForeColor = Color.White
            };
            btnRefresh.FlatAppearance.BorderSize = 0;
            btnRefresh.Click += (s, e) => _onRefreshWeather();
            Controls.Add(btnRefresh);

            Button btnClose = new Button
            {
                Text = T("btn.close"),
                Location = new Point(434, y + 2),
                Size = new Size(106, 30),
                FlatStyle = FlatStyle.Flat,
                BackColor = Color.FromArgb(51, 65, 85),
                ForeColor = Color.White
            };
            btnClose.FlatAppearance.BorderSize = 0;
            btnClose.Click += (s, e) => Close();
            Controls.Add(btnClose);

            ClientSize = new Size(560, y + 46);
        }

        private void AddSectionHeader(string title, ref int y)
        {
            Label lbl = new Label
            {
                Text = title,
                UseMnemonic = false,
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
            string colon = (_config.language == "zh-CN" || _config.language == "zh-TW") ? "：" : ":";
            Label lbl = new Label { Text = title + colon, UseMnemonic = false, Location = new Point(20, y + 4), AutoSize = true };
            TrackBar tb = new TrackBar
            {
                Location = new Point(176, y),
                Width = 272,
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
                Location = new Point(456, y + 4),
                Width = 80,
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
        private bool _isAutoStart;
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

        public WallpaperForm(string distPath, bool windowedPreview, bool isAutoStart = false)
        {
            _distPath = distPath;
            _windowedPreview = windowedPreview;
            _isAutoStart = isAutoStart;

            string appDataDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "EarthLiveWallpaper");
            Directory.CreateDirectory(appDataDir);
            _configPath = Path.Combine(appDataDir, "config.json");
            _config = LoadConfig();

            // Always start in Desktop Wallpaper Mode on Windows boot (--autostart) or if unspecified
            if (_isAutoStart || string.IsNullOrEmpty(_config.displayMode))
            {
                _config.displayMode = "wallpaper";
            }

            // Upgrade existing startup registry entry to include --autostart automatically
            if (IsStartupEnabled())
            {
                SetStartup(true);
            }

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
                Bounds = _config.displayMode == "foreground" ? GetTargetWorkingArea() : GetTargetScreenBounds();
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

        private Rectangle GetTargetWorkingArea()
        {
            var screens = Screen.AllScreens;
            if (_config.monitorIndex == -2)
            {
                Rectangle union = screens[0].WorkingArea;
                for (int i = 1; i < screens.Length; i++)
                {
                    union = Rectangle.Union(union, screens[i].WorkingArea);
                }
                return union;
            }
            if (_config.monitorIndex >= 0 && _config.monitorIndex < screens.Length)
            {
                return screens[_config.monitorIndex].WorkingArea;
            }
            return Screen.PrimaryScreen.WorkingArea;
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
        private List<ToolStripMenuItem> _langItems = new List<ToolStripMenuItem>();

        private string T(string key)
        {
            return I18n.T(_config.language, key);
        }

        private void SetupTrayIcon()
        {
            _trayIcon = new NotifyIcon();
            _trayIcon.Icon = CreateGlobeIcon();
            _trayIcon.DoubleClick += (s, e) => OpenSettingsDialog();
            RebuildTrayMenu();
            _trayIcon.Visible = true;
        }

        private void RebuildTrayMenu()
        {
            if (_trayMenu != null)
            {
                _trayMenu.Dispose();
            }
            _layerItems.Clear();
            _tzItems.Clear();
            _speedItems.Clear();
            _fpsItems.Clear();
            _langItems.Clear();

            _trayMenu = new ContextMenuStrip();
            _trayMenu.RightToLeft = I18n.IsRtl(_config.language) ? RightToLeft.Yes : RightToLeft.No;
            _trayMenu.Closing += (s, e) =>
            {
                if (e.CloseReason == ToolStripDropDownCloseReason.ItemClicked && !_allowMenuClose)
                {
                    e.Cancel = true;
                }
                _allowMenuClose = false;
            };

            // 0. Open full visual Settings Panel (also triggered by double-clicking tray icon)
            ToolStripMenuItem miOpenSettings = new ToolStripMenuItem(T("tray.openSettings"), null, (s, e) =>
            {
                _allowMenuClose = true;
                _trayMenu.Close();
                OpenSettingsDialog();
            });
            miOpenSettings.Font = new Font(miOpenSettings.Font, FontStyle.Bold);
            _trayMenu.Items.Add(miOpenSettings);

            // 0b. Language selector submenu (20 languages)
            ToolStripMenuItem langMenu = new ToolStripMenuItem(T("tray.language"));
            foreach (var l in I18n.Languages)
            {
                var capturedLang = l;
                ToolStripMenuItem item = new ToolStripMenuItem(capturedLang.NativeName, null, (s, e) =>
                {
                    _allowMenuClose = true;
                    _trayMenu.Close();
                    if (!string.Equals(_config.language, capturedLang.Code, StringComparison.OrdinalIgnoreCase))
                    {
                        _config.language = capturedLang.Code;
                        OnLanguageChanged();
                    }
                });
                item.Tag = capturedLang.Code;
                _langItems.Add(item);
                langMenu.DropDownItems.Add(item);
            }
            _trayMenu.Items.Add(langMenu);

            // 1. Monitor Selection submenu (refreshed dynamically when opened)
            _miMonitorMenu = new ToolStripMenuItem(T("tray.monitor"));
            KeepSubMenuOpen(_miMonitorMenu);
            _miMonitorMenu.DropDownOpening += (s, e) => PopulateMonitorMenu();
            PopulateMonitorMenu();
            _trayMenu.Items.Add(_miMonitorMenu);

            // 1b. Display Layer Mode (Wallpaper behind icons vs Foreground covering icons)
            ToolStripMenuItem dispMenu = new ToolStripMenuItem(T("tray.dispMode"));
            KeepSubMenuOpen(dispMenu);
            _miDispWallpaper = new ToolStripMenuItem(T("tray.dispWallpaper"), null, (s, e) =>
            {
                _config.displayMode = "wallpaper";
                ApplyDisplayModeAndMonitor();
                SaveAndPushConfig();
            });
            _miDispForeground = new ToolStripMenuItem(T("tray.dispForeground"), null, (s, e) =>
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
            _miModeFixed = new ToolStripMenuItem(T("tray.modeFixed"), null, (s, e) =>
            {
                _config.rotationMode = "fixed";
                SaveAndPushConfig();
            });
            _miModeRotate = new ToolStripMenuItem(T("tray.modeRotate"), null, (s, e) =>
            {
                _config.rotationMode = "rotate";
                SaveAndPushConfig();
            });
            _trayMenu.Items.Add(_miModeFixed);
            _trayMenu.Items.Add(_miModeRotate);

            // Speed submenu
            ToolStripMenuItem speedMenu = new ToolStripMenuItem(T("tray.speed"));
            KeepSubMenuOpen(speedMenu);
            double[] speeds = { 1.0, 2.5, 5.0, 10.0 };
            string[] speedNames = { "1.0°/s", "2.5°/s", "5.0°/s", "10.0°/s" };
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
            ToolStripMenuItem tzMenu = new ToolStripMenuItem(T("tray.tz"));
            KeepSubMenuOpen(tzMenu);
            var timezones = new[]
            {
                new { Offset = 8.0, Label = "东八区 UTC+8", Display = "UTC+8 (Beijing / Shanghai)" },
                new { Offset = 9.0, Label = "东九区 UTC+9", Display = "UTC+9 (Tokyo / Seoul)" },
                new { Offset = 10.0, Label = "东十区 UTC+10", Display = "UTC+10 (Sydney)" },
                new { Offset = 5.5, Label = "东五半区 UTC+5:30", Display = "UTC+5:30 (New Delhi)" },
                new { Offset = 3.0, Label = "东三区 UTC+3", Display = "UTC+3 (Moscow)" },
                new { Offset = 1.0, Label = "东一区 UTC+1", Display = "UTC+1 (Paris / Berlin)" },
                new { Offset = 0.0, Label = "零时区 UTC+0", Display = "UTC+0 (London)" },
                new { Offset = -5.0, Label = "西五区 UTC-5", Display = "UTC-5 (New York)" },
                new { Offset = -8.0, Label = "西八区 UTC-8", Display = "UTC-8 (Los Angeles)" }
            };
            bool isZh = _config.language == "zh-CN" || _config.language == "zh-TW";
            string[] zhDisplays = {
                "东八区 UTC+8 (北京/上海)", "东九区 UTC+9 (东京/首尔)", "东十区 UTC+10 (悉尼)",
                "东五半区 UTC+5:30 (新德里)", "东三区 UTC+3 (莫斯科)", "东一区 UTC+1 (巴黎/柏林)",
                "零时区 UTC+0 (伦敦)", "西五区 UTC-5 (纽约)", "西八区 UTC-8 (洛杉矶)"
            };
            for (int i = 0; i < timezones.Length; i++)
            {
                var captured = timezones[i];
                ToolStripMenuItem item = new ToolStripMenuItem(isZh ? zhDisplays[i] : captured.Display, null, (s, e) =>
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

            // 4. Layers submenu (grouped into 6 categories separated by ToolStripSeparator lines)
            ToolStripMenuItem layerMenu = new ToolStripMenuItem(T("tray.layers"));
            KeepSubMenuOpen(layerMenu);
            for (int g = 0; g < LayerCatalog.Groups.Length; g++)
            {
                var grp = LayerCatalog.Groups[g];
                if (g > 0)
                {
                    layerMenu.DropDownItems.Add(new ToolStripSeparator());
                }
                ToolStripMenuItem grpHeader = new ToolStripMenuItem("— " + T(grp.TitleKey) + " —");
                grpHeader.Enabled = false;
                layerMenu.DropDownItems.Add(grpHeader);
                foreach (string key in grp.Keys)
                {
                    AddLayerToggle(layerMenu, key, T("layer." + key));
                }
            }
            layerMenu.DropDownItems.Add(new ToolStripSeparator());
            layerMenu.DropDownItems.Add(new ToolStripMenuItem(T("tray.allOn"), null, (s, e) =>
            {
                _config.layers = new LayerConfig();
                _config.layers.satellites = true;
                _config.layers.flights = true;
                _config.layers.geology = true;
                _config.layers.oceanCurrents = true;
                _config.layers.airQuality = true;
                _config.layers.birdMigration = true;
                _config.layers.subseaAndShipping = true;
                _config.layers.population = true;
                _config.layers.wildlife = true;
                _config.layers.countryGdp = true;
                _config.layers.minerals = true;
                _config.layers.agricultureAndFishery = true;
                _config.layers.civilizations = true;
                _config.layers.humanGroups = true;
                _config.layers.religions = true;
                _config.layers.industries = true;
                _config.layers.tourism = true;
                _config.layers.chunyun = true;
                _config.layers.worldCuisine = true;
                _config.layers.transport = true;
                _config.layers.britishCommonwealth = true;
                _config.layers.worldLanguages = true;
                _config.layers.precipitationContours = true;
                SaveAndPushConfig();
            }));
            layerMenu.DropDownItems.Add(new ToolStripMenuItem(T("tray.cleanPreset"), null, (s, e) =>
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
                _config.layers.birdMigration = false;
                _config.layers.subseaAndShipping = false;
                _config.layers.population = false;
                _config.layers.wildlife = false;
                _config.layers.countryGdp = false;
                _config.layers.minerals = false;
                _config.layers.agricultureAndFishery = false;
                _config.layers.civilizations = false;
                _config.layers.humanGroups = false;
                _config.layers.religions = false;
                _config.layers.industries = false;
                _config.layers.tourism = false;
                _config.layers.chunyun = false;
                _config.layers.worldCuisine = false;
                _config.layers.transport = false;
                _config.layers.britishCommonwealth = false;
                _config.layers.worldLanguages = false;
                _config.layers.precipitationContours = false;
                _config.layers.moon = true;
                _config.layers.hud = true;
                SaveAndPushConfig();
            }));
            _trayMenu.Items.Add(layerMenu);

            // 5. FPS Limit
            ToolStripMenuItem fpsMenu = new ToolStripMenuItem(T("tray.fps"));
            KeepSubMenuOpen(fpsMenu);
            int[] fpsList = { 20, 30, 60 };
            string[] fpsLabels = { "20 FPS", "30 FPS", "60 FPS" };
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
            _trayMenu.Items.Add(new ToolStripMenuItem(T("tray.refreshWeather"), null, (s, e) => TriggerWeatherRefresh()));

            _miManualPause = new ToolStripMenuItem(T("tray.pause"), null, (s, e) =>
            {
                _manualPaused = !_manualPaused;
                SyncPauseState();
                SyncMenuChecks();
            });
            _trayMenu.Items.Add(_miManualPause);

            _miStartup = new ToolStripMenuItem(T("tray.startup"), null, (s, e) =>
            {
                SetStartup(!IsStartupEnabled());
                SyncMenuChecks();
            });
            _trayMenu.Items.Add(_miStartup);

            _trayMenu.Items.Add(new ToolStripSeparator());

            _trayMenu.Items.Add(new ToolStripMenuItem(T("tray.exit"), null, (s, e) =>
            {
                _allowMenuClose = true;
                _trayMenu.Close();
                Close();
            }));

            string tip = T("tray.tooltip");
            if (tip.Length > 60) tip = tip.Substring(0, 60);
            _trayIcon.Text = tip;
            _trayIcon.ContextMenuStrip = _trayMenu;

            SyncMenuChecks();
        }

        private void OnLanguageChanged()
        {
            RebuildTrayMenu();
            SaveAndPushConfig();
            if (_settingsDialog != null && !_settingsDialog.IsDisposed)
            {
                Point prevLoc = _settingsDialog.Location;
                _settingsDialog.Close();
                _settingsDialog = null;
                OpenSettingsDialog();
                if (_settingsDialog != null)
                {
                    _settingsDialog.StartPosition = FormStartPosition.Manual;
                    _settingsDialog.Location = prevLoc;
                }
            }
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
                string tag = sc.Primary ? T("mon.primary") : T("mon.ext");
                string text = string.Format(T("mon.fmt"), i + 1, tag, sc.Bounds.Width, sc.Bounds.Height);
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
            ToolStripMenuItem spanItem = new ToolStripMenuItem(T("mon.span"), null, (s, e) =>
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
                (enabled) => { SetStartup(enabled); SyncMenuChecks(); },
                () => OnLanguageChanged());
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

            foreach (var item in _langItems)
                item.Checked = string.Equals((string)item.Tag, _config.language, StringComparison.OrdinalIgnoreCase);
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
                    string msg = "";
                    try { msg = args.TryGetWebMessageAsString(); } catch { }
                    if (msg == "contextmenu")
                    {
                        if ((_config.displayMode == "foreground" || _windowedPreview) && _trayMenu != null)
                        {
                            BeginInvoke((Action)(() =>
                            {
                                Activate();
                                _trayMenu.Show(Cursor.Position);
                            }));
                        }
                        return;
                    }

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
            _fullscreenTimer.Tick += (s, args) =>
            {
                EnsureWallpaperAttached();
                CheckFullscreenAutoPause();
            };
            _fullscreenTimer.Start();

            // On cold Windows boot (--autostart), explorer.exe may finish creating WorkerW a few seconds after login.
            // Only retry if NOT yet attached to a valid WorkerW, and never interrupt an open menu.
            if (_isAutoStart && !_windowedPreview && _config.displayMode != "foreground")
            {
                Task.Run(async () =>
                {
                    int[] delays = { 3000, 5000, 7000 };
                    foreach (int ms in delays)
                    {
                        await Task.Delay(ms);
                        if (IsDisposed || !IsHandleCreated) return;
                        try
                        {
                            BeginInvoke((Action)(() =>
                            {
                                if (!IsDisposed && _config.displayMode != "foreground")
                                {
                                    EnsureWallpaperAttached();
                                }
                            }));
                        }
                        catch { }
                    }
                });
            }

            // Background native flight fetcher (bypasses browser CORS restrictions cleanly)
            _flightTimer = new Timer();
            _flightTimer.Interval = 180000; // Refresh global live ADS-B flights every 3 minutes to save resources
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
                    var mergedByIcao = new Dictionary<string, Dictionary<string, object>>(StringComparer.OrdinalIgnoreCase);
                    var syncLock = new object();
                    bool hasOpenSky = false;

                    // 1. Primary Global Source: OpenSky Network (all airborne flights worldwide)
                    Task tOpenSky = Task.Run(() =>
                    {
                        try
                        {
                            HttpWebRequest req = (HttpWebRequest)WebRequest.Create("https://opensky-network.org/api/states/all");
                            req.Timeout = 15000;
                            req.ReadWriteTimeout = 15000;
                            req.UserAgent = "EarthLiveWallpaper/1.0";
                            req.AutomaticDecompression = DecompressionMethods.GZip | DecompressionMethods.Deflate;

                            string body;
                            using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                            using (StreamReader sr = new StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                            {
                                body = sr.ReadToEnd();
                            }

                            var ser = new JavaScriptSerializer { MaxJsonLength = 32 * 1024 * 1024 };
                            var root = ser.DeserializeObject(body) as Dictionary<string, object>;
                            if (root == null || !root.ContainsKey("states")) return;
                            var states = root["states"] as object[];
                            if (states == null) return;

                            var localList = new List<Dictionary<string, object>>();
                            foreach (var rowObj in states)
                            {
                                var row = rowObj as object[];
                                if (row == null || row.Length < 11) continue;

                                bool onGround = row[8] is bool && (bool)row[8];
                                if (onGround) continue;

                                double lon, lat;
                                if (!TryToDouble(row[5], out lon) || !TryToDouble(row[6], out lat)) continue;

                                double altM = 0;
                                if (!TryToDouble(row[7], out altM) && row.Length > 13) TryToDouble(row[13], out altM);
                                double velMs = 0;
                                TryToDouble(row[9], out velMs);
                                if (altM < 600 || velMs < 70) continue;

                                string icao = Convert.ToString(row[0] ?? "").Trim().ToLowerInvariant();
                                string callsign = Convert.ToString(row[1] ?? "").Trim();
                                if (string.IsNullOrEmpty(icao) || string.IsNullOrEmpty(callsign)) continue;

                                double heading = 0;
                                TryToDouble(row[10], out heading);

                                var plane = new Dictionary<string, object>();
                                plane["icao24"] = icao;
                                plane["callsign"] = callsign;
                                plane["country"] = Convert.ToString(row[2] ?? "").Trim();
                                plane["lat"] = Math.Round(lat, 4);
                                plane["lon"] = Math.Round(lon, 4);
                                plane["altitudeM"] = Math.Round(altM, 0);
                                plane["velocityMs"] = Math.Round(velMs, 1);
                                plane["headingDeg"] = Math.Round(heading, 1);
                                localList.Add(plane);
                            }

                            if (localList.Count > 0)
                            {
                                lock (syncLock)
                                {
                                    hasOpenSky = true;
                                    foreach (var p in localList)
                                    {
                                        string key = (string)p["icao24"];
                                        if (!mergedByIcao.ContainsKey(key)) mergedByIcao[key] = p;
                                    }
                                }
                            }
                        }
                        catch { }
                    });

                    // 2. Always fuse China & East Asia dense feeder points from ADSB.lol + ADSB.fi
                    //    (fills domestic China & East Asia airspace gaps and deduplicates by ICAO24)
                    var supplementUrls = new List<string>
                    {
                        // ADSB.lol China & East Asia dense grid (250nm radius each)
                        "https://api.adsb.lol/v2/point/39.9/116.4/250", // Beijing / Jing-Jin-Ji
                        "https://api.adsb.lol/v2/point/31.2/121.5/250", // Shanghai / Yangtze Delta
                        "https://api.adsb.lol/v2/point/23.1/113.3/250", // Guangzhou / Pearl River Delta / HK
                        "https://api.adsb.lol/v2/point/25.0/121.5/250", // Taiwan Strait
                        "https://api.adsb.lol/v2/point/30.6/114.3/250", // Wuhan / Central China
                        "https://api.adsb.lol/v2/point/30.6/104.1/250", // Chengdu / Chongqing
                        "https://api.adsb.lol/v2/point/34.5/111.5/250", // Xi'an / Zhengzhou
                        "https://api.adsb.lol/v2/point/42.8/124.5/250", // Shenyang / Harbin / NE China
                        "https://api.adsb.lol/v2/point/24.5/104.5/250", // Kunming / Nanning / SW China
                        "https://api.adsb.lol/v2/point/36.5/134.0/250", // Japan / Korea
                        // ADSB.fi China core hubs
                        "https://opendata.adsb.fi/api/v2/lat/39.9/lon/116.4/dist/250",
                        "https://opendata.adsb.fi/api/v2/lat/31.2/lon/121.5/dist/250",
                        "https://opendata.adsb.fi/api/v2/lat/23.1/lon/113.3/dist/250",
                        "https://opendata.adsb.fi/api/v2/lat/30.6/lon/104.1/dist/250"
                    };

                    Action<IEnumerable<string>> fetchAdsbUrls = (urls) =>
                    {
                        Parallel.ForEach(urls, new ParallelOptions { MaxDegreeOfParallelism = 6 }, url =>
                        {
                            try
                            {
                                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                                req.Timeout = 9000;
                                req.ReadWriteTimeout = 9000;
                                req.UserAgent = "EarthLiveWallpaper/1.0";
                                req.AutomaticDecompression = DecompressionMethods.GZip | DecompressionMethods.Deflate;

                                string body;
                                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                                using (StreamReader sr = new StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                                {
                                    body = sr.ReadToEnd();
                                }

                                var ser = new JavaScriptSerializer { MaxJsonLength = 8 * 1024 * 1024 };
                                var root = ser.DeserializeObject(body) as Dictionary<string, object>;
                                if (root == null) return;
                                object[] acArr = null;
                                if (root.ContainsKey("ac")) acArr = root["ac"] as object[];
                                else if (root.ContainsKey("aircraft")) acArr = root["aircraft"] as object[];
                                if (acArr == null) return;

                                var localBatch = new List<Dictionary<string, object>>();
                                foreach (var obj in acArr)
                                {
                                    var item = obj as Dictionary<string, object>;
                                    if (item == null) continue;
                                    if (!item.ContainsKey("hex") || !item.ContainsKey("lat") || !item.ContainsKey("lon")) continue;

                                    string hex = Convert.ToString(item["hex"]).Trim().ToLowerInvariant();
                                    if (string.IsNullOrEmpty(hex)) continue;

                                    double lat, lon;
                                    if (!TryToDouble(item["lat"], out lat) || !TryToDouble(item["lon"], out lon)) continue;

                                    double altFt = 0;
                                    if (item.ContainsKey("alt_baro")) TryToDouble(item["alt_baro"], out altFt);
                                    if (altFt < 2000) continue;

                                    double gsKnots = 0;
                                    if (item.ContainsKey("gs")) TryToDouble(item["gs"], out gsKnots);
                                    if (gsKnots < 130) continue;

                                    double track = 0;
                                    if (item.ContainsKey("track")) TryToDouble(item["track"], out track);

                                    string callsign = item.ContainsKey("flight") ? Convert.ToString(item["flight"]).Trim() : "";
                                    if (string.IsNullOrEmpty(callsign)) callsign = hex.ToUpperInvariant();

                                    var plane = new Dictionary<string, object>();
                                    plane["icao24"] = hex;
                                    plane["callsign"] = callsign;
                                    plane["country"] = "";
                                    plane["lat"] = Math.Round(lat, 4);
                                    plane["lon"] = Math.Round(lon, 4);
                                    plane["altitudeM"] = Math.Round(altFt * 0.3048, 0);
                                    plane["velocityMs"] = Math.Round(gsKnots * 0.514444, 1);
                                    plane["headingDeg"] = Math.Round(track, 1);
                                    localBatch.Add(plane);
                                }

                                lock (syncLock)
                                {
                                    foreach (var plane in localBatch)
                                    {
                                        string key = (string)plane["icao24"];
                                        // Prefer ADSB.lol/fi fresher local coordinates when merging
                                        if (!mergedByIcao.ContainsKey(key))
                                        {
                                            mergedByIcao[key] = plane;
                                        }
                                    }
                                }
                            }
                            catch { }
                        });
                    };

                    Task tChinaFusion = Task.Run(() => fetchAdsbUrls(supplementUrls));
                    Task.WaitAll(tOpenSky, tChinaFusion);

                    // 3. If OpenSky failed/rate-limited, also pull global hubs from ADSB.lol so rest of world stays populated
                    if (!hasOpenSky)
                    {
                        var globalFallback = new[]
                        {
                            "https://api.adsb.lol/v2/point/13.7/100.5/250",
                            "https://api.adsb.lol/v2/point/-33.8/151.2/250",
                            "https://api.adsb.lol/v2/point/25.2/55.3/250",
                            "https://api.adsb.lol/v2/point/50.1/8.7/250",
                            "https://api.adsb.lol/v2/point/51.5/-0.1/250",
                            "https://api.adsb.lol/v2/point/40.7/-74.0/250",
                            "https://api.adsb.lol/v2/point/34.0/-118.2/250",
                            "https://api.adsb.lol/v2/point/-23.5/-46.6/250"
                        };
                        fetchAdsbUrls(globalFallback);
                    }

                    // 4. Prioritize keeping 100% of China & East Asia flights without subsampling;
                    //    cap total global count at 5000 for smooth 30-60 FPS rendering.
                    var priorityAsia = new List<Dictionary<string, object>>();
                    var restOfWorld = new List<Dictionary<string, object>>();
                    foreach (var p in mergedByIcao.Values)
                    {
                        double lat = (double)p["lat"];
                        double lon = (double)p["lon"];
                        if (lat >= 15.0 && lat <= 54.0 && lon >= 73.0 && lon <= 145.0)
                        {
                            priorityAsia.Add(p);
                        }
                        else
                        {
                            restOfWorld.Add(p);
                        }
                    }

                    var collected = new List<Dictionary<string, object>>(priorityAsia);
                    const int maxTotal = 5000;
                    int remainingSlots = Math.Max(0, maxTotal - collected.Count);
                    if (restOfWorld.Count > remainingSlots && remainingSlots > 0)
                    {
                        double step = (double)restOfWorld.Count / remainingSlots;
                        for (int i = 0; i < remainingSlots; i++)
                        {
                            collected.Add(restOfWorld[(int)(i * step)]);
                        }
                    }
                    else
                    {
                        collected.AddRange(restOfWorld);
                    }

                    if (collected.Count > 0)
                    {
                        var outSer = new JavaScriptSerializer { MaxJsonLength = 16 * 1024 * 1024 };
                        string json = outSer.Serialize(collected);
                        _latestFlightsJson = json;
                        string tagCopy = hasOpenSky ? "opensky+adsb" : "adsb-lol";
                        if (!IsDisposed && IsHandleCreated)
                        {
                            BeginInvoke((Action)(() => PushFlightsToWeb(json, tagCopy)));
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

        private void PushFlightsToWeb(string json, string source = "opensky")
        {
            if (!_webReady || _webView == null || _webView.CoreWebView2 == null) return;
            _webView.CoreWebView2.ExecuteScriptAsync(
                "window.receiveLiveFlights && window.receiveLiveFlights(" + json + ", '" + source + "');");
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

                Rectangle target = GetTargetWorkingArea();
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

        private void EnsureWallpaperAttached()
        {
            if (_windowedPreview || _config.displayMode == "foreground" || IsDisposed || !IsHandleCreated) return;
            if (_trayMenu != null && _trayMenu.Visible) return;

            bool parentValid =
                _isAttachedToWorkerW &&
                _workerW != IntPtr.Zero &&
                NativeMethods.IsWindow(_workerW) &&
                NativeMethods.GetParent(Handle) == _workerW;

            // Already attached to a valid WorkerW — do nothing so we never trigger desktop refresh or close menus
            if (parentValid) return;

            IntPtr freshWorkerW = NativeMethods.GetDesktopWorkerW();
            if (freshWorkerW != IntPtr.Zero)
            {
                _workerW = freshWorkerW;
                NativeMethods.SetParent(Handle, _workerW);
                _isAttachedToWorkerW = true;
                MoveToSelectedMonitor(false);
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
                        key.SetValue(StartupAppName, "\"" + Application.ExecutablePath + "\" --autostart");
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
            bool autoStart = false;
            foreach (string a in args)
            {
                if (a.Equals("--window", StringComparison.OrdinalIgnoreCase) ||
                    a.Equals("-w", StringComparison.OrdinalIgnoreCase))
                {
                    windowed = true;
                }
                else if (a.Equals("--autostart", StringComparison.OrdinalIgnoreCase))
                {
                    autoStart = true;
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

            Application.Run(new WallpaperForm(distPath, windowed, autoStart));
        }
    }
}
