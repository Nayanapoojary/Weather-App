import { useState, useEffect } from "react";

const API_KEY = "fccd5475ea72825cab726402e66546cb";
const BASE = "https://api.openweathermap.org";

const CITY_ALIASES = {
  "bangalore": ["Bengaluru,IN", "Bangalore,IN", "Bangalore"],
  "bengaluru": ["Bengaluru,IN", "Bangalore,IN"],
  "mysore": ["Mysuru,IN", "Mysore,IN", "Mysore"],
  "mysuru": ["Mysuru,IN", "Mysore,IN"],
  "mumbai": ["Mumbai,IN", "Bombay,IN"],
  "kolkata": ["Kolkata,IN", "Calcutta,IN"],
  "chennai": ["Chennai,IN", "Madras,IN"],
  "hubli": ["Hubballi,IN", "Hubli,IN"],
  "hubballi": ["Hubballi,IN", "Hubli,IN"],
  "mangalore": ["Mangaluru,IN", "Mangalore,IN"],
  "mangaluru": ["Mangaluru,IN", "Mangalore,IN"],
  "belgaum": ["Belagavi,IN", "Belgaum,IN"],
  "belagavi": ["Belagavi,IN", "Belgaum,IN"],
  "shimoga": ["Shivamogga,IN", "Shimoga,IN"],
  "shivamogga": ["Shivamogga,IN", "Shimoga,IN"],
  "gulbarga": ["Kalaburagi,IN", "Gulbarga,IN"],
  "bijapur": ["Vijayapura,IN", "Bijapur,IN"],
  "kochi": ["Kochi,IN", "Cochin,IN"],
  "varanasi": ["Varanasi,IN", "Banaras,IN"],
};

const INDIA_CITIES = [
  "Mumbai","Delhi","Bangalore","Hyderabad","Chennai","Kolkata","Pune","Ahmedabad",
  "Jaipur","Surat","Lucknow","Kanpur","Nagpur","Indore","Thane","Bhopal",
  "Visakhapatnam","Patna","Vadodara","Ghaziabad","Ludhiana","Agra","Nashik",
  "Faridabad","Meerut","Rajkot","Varanasi","Srinagar","Aurangabad","Dhanbad",
  "Amritsar","Allahabad","Ranchi","Howrah","Coimbatore","Jabalpur","Gwalior",
  "Vijayawada","Jodhpur","Madurai","Raipur","Kota","Chandigarh","Guwahati",
  "Solapur","Mysore","Tiruchirappalli","Bareilly","Aligarh","Moradabad",
  "Jalandhar","Bhubaneswar","Salem","Warangal","Guntur","Gorakhpur","Bikaner",
  "Noida","Jamshedpur","Cuttack","Kochi","Dehradun","Durgapur","Kolhapur",
  "Ajmer","Mangalore","Ujjain","Siliguri","Jhansi","Nellore","Jammu","Belgaum",
  "Patiala","Gurgaon","Shimla","Manali","Ooty","Darjeeling","Gangtok",
  "Shillong","Panaji","Pondicherry","Mathura","Tirupati","Leh","Amravati",
  "Nanded","Sangli","Malegaon","Jalgaon","Akola","Latur","Dhule","Ahmednagar",
  "Chandrapur","Ichalkaranji","Parbhani","Jalna","Bhiwandi","Nashik","Panvel",
  "Bardhaman","Asansol","Kharagpur","Siliguri","Malda","Baharampur",
  "Tinsukia","Dibrugarh","Jorhat","Silchar","Imphal","Agartala","Itanagar",
  "Kohima","Aizawl","Haridwar","Rishikesh","Mussoorie","Nainital","Roorkee",
  "Haldwani","Rudrapur","Kashipur","Almora","Mandi","Solan","Dharamsala",
  "Palampur","Baddi","Nahan","Kullu","Pathankot","Hoshiarpur","Batala",
  "Gurdaspur","Moga","Firozpur","Khanna","Phagwara","Panipat","Ambala",
  "Yamunanagar","Rohtak","Hisar","Karnal","Sonipat","Panchkula","Bhiwani",
  "Sirsa","Tiruppur","Vellore","Erode","Thoothukudi","Dindigul","Thanjavur",
  "Nagercoil","Hosur","Kanchipuram","Rajahmundry","Kakinada","Kadapa",
  "Anantapur","Kurnool","Vizianagaram","Eluru","Ongole","Karimnagar",
  "Khammam","Nizamabad","Mahbubnagar","Nalgonda","Adilabad","Ramagundam",
  "Bhilai","Bilaspur","Korba","Durg","Rajnandgaon","Jagdalpur","Raigarh",
  "Ambikapur","Ranchi","Jamshedpur","Dhanbad","Bokaro","Giridih","Hazaribagh",
  "Deoghar","Gaya","Muzaffarpur","Darbhanga","Bhagalpur","Begusarai","Puri",
  "Rourkela","Sambalpur","Balasore","Bhubaneswar","Cuttack","Satna","Rewa",
  "Vidisha","Sagar","Dewas","Murwara","Singrauli","Chhatarpur","Damoh",
];

const KARNATAKA_CITIES = [
  "Bangalore","Mysore","Hubli","Dharwad","Mangalore","Belgaum","Gulbarga",
  "Davanagere","Bellary","Bijapur","Shimoga","Tumkur","Raichur","Bidar",
  "Hospet","Gadag","Udupi","Bhadravati","Chitradurga","Kolar","Hassan",
  "Mandya","Chikmagalur","Bagalkot","Haveri","Karwar","Sirsi","Madikeri",
  "Puttur","Bantwal","Sagara","Ranibennur","Tiptur","Chikkaballapur","Yadgir",
  "Ramanagara","Channapatna","Sindhanur","Gangavathi","Koppal","Ilkal","Mudhol",
  "Nanjangud","Gokak","Athni","Saundatti","Harihar","Byadgi","Shiggaon",
  "Nargund","Navalgund","Annigeri","Arkalgud","Arsikere","Belur",
  "Channarayapatna","Sakleshpur","Doddaballapur","Devanahalli","Nelamangala",
  "Hosakote","Malur","Srinivaspur","Mulbagal","Bangarpet","Pavagada","Madhugiri",
  "Sira","Kunigal","Turuvekere","Gubbi","Koratagere","Kadur","Tarikere",
  "Mudigere","Koppa","Sringeri","Thirthahalli","Kundapur","Brahmavar","Manipal",
  "Karkala","Moodbidri","Sullia","Belthangady","Ullal","Yellapur","Honnavar",
  "Kumta","Ankola","Dandeli","Nippani","Chikodi","Raybag","Hukkeri","Jamakhandi",
  "Bilgi","Badami","Hungund","Muddebihal","Sindgi","Indi","Afzalpur","Sedam",
  "Chittapur","Shahapur","Shorapur","Basavakalyan","Deodurga","Manvi",
  "Lingasugur","Kustagi","Yelbarga","Mundargi","Shirahatti","Lakshmeshwar",
  "Rona","Hirekerur","Hanagal","Savanur","Rattihalli","Sandur","Kampli",
  "Siruguppa","Hagaribommanahalli","Channagiri","Jagalur","Holalkere",
  "Harapanahalli","Krishnarajapete","Nagamangala","Maddur","Malavalli",
  "Pandavapura","Srirangapatna","Hunsur","Periyapatna","HD Kote","Gundlupet",
  "Chamarajanagar","Yelandur","Kollegal","Kanakapura","Magadi","Anekal",
  "Robertsonpet","Whitefield","Yelahanka","Shivamogga","Hubballi","Vijayapura",
  "Belagavi","Kalaburagi","Mysuru","Bengaluru","Mangaluru",
];

const ALL_CITIES = [...new Set([...INDIA_CITIES, ...KARNATAKA_CITIES])].sort();

const weatherIcons = {
  "01d":"☀️","01n":"🌙","02d":"⛅","02n":"🌥️","03d":"☁️","03n":"☁️",
  "04d":"☁️","04n":"☁️","09d":"🌧️","09n":"🌧️","10d":"🌦️","10n":"🌧️",
  "11d":"⛈️","11n":"⛈️","13d":"❄️","13n":"❄️","50d":"🌫️","50n":"🌫️",
};

const aqiLabels = ["","Good","Fair","Moderate","Poor","Very Poor"];
const aqiColors = ["","#4ade80","#a3e635","#facc15","#fb923c","#f87171"];
const windDir = (deg) => ["N","NE","E","SE","S","SW","W","NW"][Math.round((deg||0)/45)%8];
const formatTime = (unix) => unix ? new Date(unix*1000).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}) : "N/A";

const tryFetchCity = async (cityName) => {
  const key = cityName.toLowerCase().trim();
  const aliases = CITY_ALIASES[key];
  const attempts = aliases
    ? aliases
    : [`${cityName},IN`, cityName];

  for (const attempt of attempts) {
    try {
      const res = await fetch(`${BASE}/data/2.5/weather?q=${encodeURIComponent(attempt)}&appid=${API_KEY}&units=metric`);
      const data = await res.json();
      if (data && data.cod === 200 && data.name) return data;
    } catch {}
  }
  return null;
};

export default function App() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [filter, setFilter] = useState("all");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("current");
  const [unit, setUnit] = useState("metric");
  const [time, setTime] = useState(new Date());
  const [localTime, setLocalTime] = useState(null);

  // Auto load Bangalore on start
  useEffect(() => {
    loadCity("Bangalore");
  }, []);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => {
      setTime(new Date());
      if (weather?.timezone) {
        const utc = Date.now() + new Date().getTimezoneOffset() * 60000;
        setLocalTime(new Date(utc + weather.timezone * 1000));
      }
    }, 1000);
    return () => clearInterval(t);
  }, [weather]);

  // Autocomplete
  useEffect(() => {
    if (query.length < 2) { setSuggestions([]); return; }
    const cityList = filter === "karnataka" ? KARNATAKA_CITIES : ALL_CITIES;
    const q = query.toLowerCase();
    const starts = cityList.filter(c => c.toLowerCase().startsWith(q));
    const contains = cityList.filter(c => !c.toLowerCase().startsWith(q) && c.toLowerCase().includes(q));
    setSuggestions([...starts, ...contains].slice(0, 10));
  }, [query, filter]);

  const loadCity = async (cityName) => {
    if (!cityName?.trim()) return;
    setLoading(true);
    setError("");
    setSuggestions([]);
    setQuery(cityName);

    const w = await tryFetchCity(cityName);

    if (w) {
      setWeather(w);
      setTab("current");
      const lat = w?.coord?.lat;
      const lon = w?.coord?.lon;
      if (lat && lon) {
        try {
          const [fRes, aqRes] = await Promise.all([
            fetch(`${BASE}/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${unit}`),
            fetch(`${BASE}/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`),
          ]);
          setForecast(await fRes.json());
          setAirQuality(await aqRes.json());
        } catch {}
      }
      setHistory(prev => {
        const entry = { name: w.name, searchedAs: cityName, country: w?.sys?.country || "IN", time: new Date().toLocaleTimeString("en-IN") };
        return [entry, ...prev.filter(h => h.name !== w.name)].slice(0, 12);
      });
    } else {
      setError(`"${cityName}" not found. Try a nearby city or check spelling.`);
    }
    setLoading(false);
  };

  const getLiveLocation = () => {
    if (!navigator.geolocation) { setError("Geolocation not supported."); return; }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const res = await fetch(`${BASE}/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&appid=${API_KEY}&units=${unit}`);
        const w = await res.json();
        if (w?.cod === 200 && w.name) {
          setWeather(w);
          setQuery(w.name);
          const { lat, lon } = w.coord;
          const [fRes, aqRes] = await Promise.all([
            fetch(`${BASE}/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${unit}`),
            fetch(`${BASE}/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`),
          ]);
          setForecast(await fRes.json());
          setAirQuality(await aqRes.json());
        } else {
          setError("Could not get your location weather.");
        }
      } catch { setError("Network error."); }
      setLoading(false);
    }, () => { setError("Location access denied."); setLoading(false); });
  };

  const tempUnit = unit === "metric" ? "°C" : "°F";
  const speedUnit = unit === "metric" ? "m/s" : "mph";
  const aqi = airQuality?.list?.[0]?.main?.aqi;
  const components = airQuality?.list?.[0]?.components;
  const dailyGroups = forecast?.list?.reduce((acc, item) => {
    const day = new Date(item.dt * 1000).toDateString();
    if (!acc[day]) acc[day] = [];
    acc[day].push(item);
    return acc;
  }, {});

  const w = weather;
  const cityName = w?.name || "";
  const country = w?.sys?.country || "IN";
  const icon = w?.weather?.[0]?.icon || "01d";
  const description = w?.weather?.[0]?.description || "";
  const temp = w?.main?.temp != null ? Math.round(w.main.temp) : "--";
  const feelsLike = w?.main?.feels_like != null ? Math.round(w.main.feels_like) : "--";
  const tempMax = w?.main?.temp_max != null ? Math.round(w.main.temp_max) : "--";
  const tempMin = w?.main?.temp_min != null ? Math.round(w.main.temp_min) : "--";
  const humidity = w?.main?.humidity ?? "--";
  const pressure = w?.main?.pressure ?? "--";
  const windSpeed = w?.wind?.speed ?? "--";
  const windGust = w?.wind?.gust ?? null;
  const windDeg = w?.wind?.deg ?? 0;
  const visibility = w?.visibility ?? 0;
  const cloudCover = w?.clouds?.all ?? "--";
  const sunrise = w?.sys?.sunrise ?? null;
  const sunset = w?.sys?.sunset ?? null;
  const lat = w?.coord?.lat ?? "--";
  const lon = w?.coord?.lon ?? "--";

  const popularIndia = ["Mumbai","Delhi","Bangalore","Chennai","Kolkata","Hyderabad","Pune","Jaipur","Kochi","Agra","Varanasi","Shimla","Goa","Ooty","Manali"];
  const popularKarnataka = ["Bangalore","Mysore","Mangalore","Hubli","Dharwad","Belgaum","Shimoga","Hassan","Udupi","Madikeri","Davanagere","Gulbarga","Hospet","Tumkur","Bellary"];

  const S = {
    wrap: { minHeight:"100vh", background:"linear-gradient(135deg,#060612 0%,#0f0a2e 50%,#051222 100%)", fontFamily:"'Segoe UI',sans-serif", color:"#e2e8f0" },
    header: { background:"rgba(255,255,255,0.04)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(255,255,255,0.08)", padding:"12px 20px", display:"flex", alignItems:"center", gap:"10px", flexWrap:"wrap", position:"sticky", top:0, zIndex:200 },
    logo: { fontSize:"18px", fontWeight:"800", background:"linear-gradient(90deg,#f97316,#a78bfa)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", whiteSpace:"nowrap" },
    searchWrap: { position:"relative", flex:1, maxWidth:"460px" },
    input: { width:"100%", padding:"10px 16px", borderRadius:"12px", border:"1px solid rgba(255,255,255,0.15)", background:"rgba(255,255,255,0.08)", color:"#fff", fontSize:"14px", outline:"none", boxSizing:"border-box" },
    dropdown: { position:"absolute", top:"44px", left:0, right:0, background:"#1a1040", border:"1px solid rgba(255,255,255,0.12)", borderRadius:"12px", overflow:"hidden", zIndex:300, boxShadow:"0 8px 32px rgba(0,0,0,0.6)" },
    dropItem: { padding:"10px 16px", cursor:"pointer", fontSize:"14px", borderBottom:"1px solid rgba(255,255,255,0.05)" },
    btn: (p) => ({ padding:"9px 16px", borderRadius:"12px", border:p?"none":"1px solid rgba(255,255,255,0.12)", cursor:"pointer", fontSize:"13px", fontWeight:"600", background:p?"linear-gradient(135deg,#6366f1,#8b5cf6)":"rgba(255,255,255,0.07)", color:p?"#fff":"#cbd5e1", whiteSpace:"nowrap" }),
    filterBtn: (a) => ({ padding:"8px 14px", borderRadius:"20px", border:"none", cursor:"pointer", fontSize:"12px", fontWeight:"700", background:a?"linear-gradient(135deg,#f97316,#ec4899)":"rgba(255,255,255,0.07)", color:a?"#fff":"#94a3b8" }),
    unitBox: { display:"flex", background:"rgba(255,255,255,0.06)", borderRadius:"10px", overflow:"hidden", border:"1px solid rgba(255,255,255,0.1)" },
    unitBtn: (a) => ({ padding:"8px 12px", border:"none", cursor:"pointer", fontSize:"13px", fontWeight:"700", background:a?"linear-gradient(135deg,#6366f1,#8b5cf6)":"transparent", color:a?"#fff":"#64748b" }),
    main: { padding:"18px 20px", maxWidth:"1100px", margin:"0 auto" },
    tabs: { display:"flex", gap:"4px", marginBottom:"16px", background:"rgba(255,255,255,0.04)", padding:"5px", borderRadius:"14px", flexWrap:"wrap" },
    tabBtn: (a) => ({ padding:"9px 14px", borderRadius:"10px", border:"none", cursor:"pointer", fontSize:"13px", fontWeight:"600", background:a?"linear-gradient(135deg,#6366f1,#8b5cf6)":"transparent", color:a?"#fff":"#64748b", flex:"1 1 auto" }),
    card: { background:"rgba(255,255,255,0.05)", backdropFilter:"blur(10px)", borderRadius:"16px", border:"1px solid rgba(255,255,255,0.08)", padding:"16px" },
    grid: { display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))", gap:"10px", marginBottom:"14px" },
    lbl: { fontSize:"10px", color:"#64748b", textTransform:"uppercase", letterSpacing:"1px", marginBottom:"5px" },
    val: { fontSize:"22px", fontWeight:"700" },
    sub: { fontSize:"11px", color:"#64748b", marginTop:"2px" },
    err: { background:"rgba(239,68,68,0.12)", border:"1px solid rgba(239,68,68,0.25)", borderRadius:"12px", padding:"12px 18px", color:"#fca5a5", marginBottom:"14px", fontSize:"14px" },
    secTitle: { fontSize:"10px", fontWeight:"700", color:"#4f6272", textTransform:"uppercase", letterSpacing:"2px", marginBottom:"10px", marginTop:"6px" },
    cityBtn: { padding:"7px 13px", borderRadius:"20px", border:"1px solid rgba(255,255,255,0.1)", background:"rgba(255,255,255,0.05)", color:"#cbd5e1", cursor:"pointer", fontSize:"12px" },
  };

  return (
    <div style={S.wrap}>
      <div style={S.header}>
        <div style={S.logo}>🇮🇳 WeatherIndia</div>
        <div style={{ display:"flex", gap:"6px" }}>
          <button style={S.filterBtn(filter==="all")} onClick={() => setFilter("all")}>🇮🇳 All India</button>
          <button style={S.filterBtn(filter==="karnataka")} onClick={() => setFilter("karnataka")}>🌿 Karnataka</button>
        </div>
        <div style={S.searchWrap}>
          <input style={S.input} value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && loadCity(query)}
            placeholder={filter==="karnataka" ? "Search Karnataka city... e.g. Hubli, Udupi" : "Search any Indian city... e.g. Mumbai, Jaipur"} />
          {suggestions.length > 0 && (
            <div style={S.dropdown}>
              {suggestions.map(city => (
                <div key={city} style={S.dropItem}
                  onMouseEnter={e => e.currentTarget.style.background="rgba(99,102,241,0.2)"}
                  onMouseLeave={e => e.currentTarget.style.background="transparent"}
                  onClick={() => loadCity(city)}>
                  📍 {city}
                </div>
              ))}
            </div>
          )}
        </div>
        <button style={S.btn(true)} onClick={() => loadCity(query)}>🔍 Search</button>
        <button style={S.btn(false)} onClick={getLiveLocation}>📍 Live</button>
        <div style={S.unitBox}>
          <button style={S.unitBtn(unit==="metric")} onClick={() => setUnit("metric")}>°C</button>
          <button style={S.unitBtn(unit==="imperial")} onClick={() => setUnit("imperial")}>°F</button>
        </div>
      </div>

      <div style={S.main}>
        {/* Clock */}
        <div style={{ textAlign:"center", padding:"14px 0 18px" }}>
          <div style={{ fontSize:"48px", fontWeight:"800", letterSpacing:"-2px", background:"linear-gradient(90deg,#e2e8f0,#a78bfa)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", lineHeight:1 }}>
            {time.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
          </div>
          <div style={{ fontSize:"13px", color:"#64748b", marginTop:"6px" }}>
            {time.toLocaleDateString("en-IN",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
            {cityName && ` · ${cityName}, ${country}`}
          </div>
          {localTime && cityName && (
            <div style={{ fontSize:"13px", color:"#a78bfa", marginTop:"3px" }}>
              🕐 {cityName} local time: {localTime.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
            </div>
          )}
        </div>

        {error && <div style={S.err}>⚠️ {error}</div>}

        {loading ? (
          <div style={{ textAlign:"center", padding:"60px", fontSize:"36px" }}>
            <div style={{ animation:"spin 1s linear infinite", display:"inline-block" }}>🌀</div>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            <div style={{ fontSize:"14px", color:"#64748b", marginTop:"12px" }}>Fetching weather...</div>
          </div>
        ) : weather ? (
          <>
            <div style={S.tabs}>
              {[["current","🌤️ Current"],["forecast","📅 Forecast"],["map","🗺️ Map"],["cities","🏙️ Cities"],["history","🕐 History"]].map(([id,lbl]) => (
                <button key={id} style={S.tabBtn(tab===id)} onClick={() => setTab(id)}>{lbl}</button>
              ))}
            </div>

            {/* CURRENT */}
            {tab==="current" && (
              <>
                <div style={{ ...S.card, marginBottom:"14px", padding:"24px", position:"relative", overflow:"hidden" }}>
                  <div style={{ position:"absolute", top:-20, right:-10, fontSize:"120px", opacity:0.06 }}>
                    {weatherIcons[icon]}
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"14px" }}>
                    <div>
                      <div style={{ fontSize:"16px", color:"#f97316", fontWeight:"800", marginBottom:"2px" }}>
                        📍 {cityName}, {country}
                      </div>
                      <div style={{ fontSize:"12px", color:"#64748b", marginBottom:"10px" }}>
                        🌐 {typeof lat==="number"?lat.toFixed(3):lat}°N, {typeof lon==="number"?lon.toFixed(3):lon}°E
                        {localTime && <span style={{ marginLeft:"12px", color:"#a78bfa" }}>🕐 Local: {localTime.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</span>}
                      </div>
                      <div style={{ fontSize:"58px", fontWeight:"800", lineHeight:1, letterSpacing:"-3px" }}>
                        {temp}<span style={{ fontSize:"26px", color:"#94a3b8" }}>{tempUnit}</span>
                      </div>
                      <div style={{ fontSize:"15px", color:"#94a3b8", marginTop:"6px", textTransform:"capitalize" }}>{description}</div>
                      <div style={{ fontSize:"13px", color:"#64748b", marginTop:"4px" }}>
                        Feels like {feelsLike}{tempUnit} · High {tempMax}{tempUnit} · Low {tempMin}{tempUnit}
                      </div>
                    </div>
                    <div style={{ fontSize:"68px" }}>{weatherIcons[icon]}</div>
                  </div>
                  <div style={{ display:"flex", gap:"16px", marginTop:"16px", flexWrap:"wrap", borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:"14px" }}>
                    <span style={{ fontSize:"13px", color:"#94a3b8" }}>💧 {humidity}%</span>
                    <span style={{ fontSize:"13px", color:"#94a3b8" }}>💨 {windSpeed} {speedUnit} {windDir(windDeg)}</span>
                    <span style={{ fontSize:"13px", color:"#94a3b8" }}>👁️ {(visibility/1000).toFixed(1)}km</span>
                    <span style={{ fontSize:"13px", color:"#94a3b8" }}>🌡️ {pressure}hPa</span>
                    {sunrise && <span style={{ fontSize:"13px", color:"#94a3b8" }}>🌅 {formatTime(sunrise)}</span>}
                    {sunset && <span style={{ fontSize:"13px", color:"#94a3b8" }}>🌇 {formatTime(sunset)}</span>}
                    {aqi && <span style={{ fontSize:"13px", color:aqiColors[aqi], fontWeight:"700" }}>🌿 AQI: {aqiLabels[aqi]}</span>}
                  </div>
                </div>

                <div style={S.secTitle}>🔬 Complete Weather Details</div>
                <div style={S.grid}>
                  {[
                    {lbl:"💧 Humidity", val:`${humidity}%`, sub:humidity>70?"High":humidity>40?"Comfortable":"Dry"},
                    {lbl:"💨 Wind Speed", val:`${windSpeed} ${speedUnit}`, sub:`Direction: ${windDir(windDeg)}`},
                    {lbl:"💨 Wind Gust", val:windGust?`${windGust} ${speedUnit}`:"N/A", sub:"Max gust"},
                    {lbl:"🌡️ Pressure", val:`${pressure} hPa`, sub:"Atmospheric"},
                    {lbl:"👁️ Visibility", val:`${(visibility/1000).toFixed(1)} km`, sub:visibility>=10000?"Excellent":"Reduced"},
                    {lbl:"☁️ Cloud Cover", val:`${cloudCover}%`, sub:cloudCover<30?"Clear sky":"Cloudy"},
                    {lbl:"🌅 Sunrise", val:formatTime(sunrise), sub:"Morning"},
                    {lbl:"🌇 Sunset", val:formatTime(sunset), sub:"Evening"},
                    {lbl:"🌡️ Feels Like", val:`${feelsLike}${tempUnit}`, sub:"Apparent temp"},
                    {lbl:"🔼 Today High", val:`${tempMax}${tempUnit}`, sub:"Max temperature"},
                    {lbl:"🔽 Today Low", val:`${tempMin}${tempUnit}`, sub:"Min temperature"},
                    {lbl:"🌐 Coordinates", val:`${typeof lat==="number"?lat.toFixed(2):lat}°N`, sub:`${typeof lon==="number"?lon.toFixed(2):lon}°E`},
                  ].map(({lbl,val,sub})=>(
                    <div key={lbl} style={S.card}>
                      <div style={S.lbl}>{lbl}</div>
                      <div style={S.val}>{val}</div>
                      <div style={S.sub}>{sub}</div>
                    </div>
                  ))}
                </div>

                {aqi && (
                  <>
                    <div style={S.secTitle}>🌿 Air Quality Index</div>
                    <div style={{ ...S.card, marginBottom:"14px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:"16px", marginBottom:"14px" }}>
                        <div style={{ fontSize:"30px", fontWeight:"800", color:aqiColors[aqi] }}>{aqiLabels[aqi]}</div>
                        <div style={{ fontSize:"13px", color:"#64748b" }}>AQI Level {aqi}/5</div>
                      </div>
                      {components && (
                        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(105px,1fr))", gap:"8px" }}>
                          {Object.entries(components).map(([k,v])=>(
                            <div key={k} style={{ background:"rgba(255,255,255,0.04)", borderRadius:"10px", padding:"10px 12px" }}>
                              <div style={{ fontSize:"9px", color:"#64748b", textTransform:"uppercase" }}>{k}</div>
                              <div style={{ fontSize:"16px", fontWeight:"700", marginTop:"2px" }}>{v.toFixed(2)}</div>
                              <div style={{ fontSize:"9px", color:"#64748b" }}>μg/m³</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}

            {/* FORECAST */}
            {tab==="forecast" && forecast && (
              <>
                <div style={S.secTitle}>📅 5-Day Hourly Forecast — {cityName}</div>
                {Object.entries(dailyGroups||{}).map(([day,items])=>(
                  <div key={day} style={{ marginBottom:"18px" }}>
                    <div style={{ fontSize:"13px", fontWeight:"700", color:"#f97316", marginBottom:"8px" }}>
                      {new Date(items[0].dt*1000).toLocaleDateString("en-IN",{weekday:"long",month:"long",day:"numeric"})}
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(110px,1fr))", gap:"8px" }}>
                      {items.map(item=>(
                        <div key={item.dt} style={{ ...S.card, textAlign:"center", padding:"12px 8px" }}>
                          <div style={{ fontSize:"11px", color:"#64748b" }}>
                            {new Date(item.dt*1000).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}
                          </div>
                          <div style={{ fontSize:"24px", margin:"5px 0" }}>{weatherIcons[item?.weather?.[0]?.icon]||"🌤️"}</div>
                          <div style={{ fontSize:"16px", fontWeight:"700" }}>{Math.round(item?.main?.temp??0)}{tempUnit}</div>
                          <div style={{ fontSize:"10px", color:"#94a3b8", textTransform:"capitalize", margin:"2px 0" }}>{item?.weather?.[0]?.description||""}</div>
                          <div style={{ fontSize:"10px", color:"#64748b" }}>💧{item?.main?.humidity??"--"}%</div>
                          {item?.pop>0 && <div style={{ fontSize:"10px", color:"#60a5fa" }}>🌧️{Math.round(item.pop*100)}%</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* MAP TAB */}
            {tab==="map" && weather && (
              <>
                <div style={S.secTitle}>🗺️ City Location Map — {cityName}, {country}</div>
                <div style={{ ...S.card, marginBottom:"14px", overflow:"hidden", padding:0 }}>
                  {/* City info bar */}
                  <div style={{ padding:"14px 18px", display:"flex", alignItems:"center", gap:"14px", flexWrap:"wrap", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ fontSize:"28px" }}>{weatherIcons[icon]}</div>
                    <div>
                      <div style={{ fontWeight:"800", fontSize:"16px", color:"#f97316" }}>📍 {cityName}, {country}</div>
                      <div style={{ fontSize:"12px", color:"#64748b", marginTop:"2px" }}>
                        Lat: {typeof lat==="number"?lat.toFixed(4):lat}° &nbsp;|&nbsp; Lon: {typeof lon==="number"?lon.toFixed(4):lon}° &nbsp;|&nbsp; {temp}{tempUnit} · {description}
                      </div>
                    </div>
                    <a
                      href={`https://www.google.com/maps?q=${lat},${lon}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ marginLeft:"auto", padding:"8px 16px", borderRadius:"10px", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", textDecoration:"none", fontSize:"13px", fontWeight:"600" }}>
                      Open in Google Maps →
                    </a>
                  </div>

                  {/* OpenStreetMap iframe - FREE, no API key needed */}
                  <div style={{ position:"relative", width:"100%", height:"480px" }}>
                    <iframe
                      title="City Map"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.3},${lat-0.2},${lon+0.3},${lat+0.2}&layer=mapnik&marker=${lat},${lon}`}
                      style={{ width:"100%", height:"100%", border:"none" }}
                      loading="lazy"
                    />
                    {/* Pin overlay label */}
                    <div style={{ position:"absolute", top:"12px", left:"12px", background:"rgba(10,10,30,0.85)", backdropFilter:"blur(8px)", borderRadius:"10px", padding:"8px 14px", border:"1px solid rgba(255,255,255,0.1)", pointerEvents:"none" }}>
                      <div style={{ fontSize:"13px", fontWeight:"700", color:"#f97316" }}>📍 {cityName}</div>
                      <div style={{ fontSize:"11px", color:"#94a3b8", marginTop:"2px" }}>{typeof lat==="number"?lat.toFixed(4):lat}°N, {typeof lon==="number"?lon.toFixed(4):lon}°E</div>
                    </div>
                  </div>
                </div>

                {/* Weather summary below map */}
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))", gap:"10px" }}>
                  {[
                    {lbl:"🌡️ Temperature", val:`${temp}${tempUnit}`, sub:description},
                    {lbl:"💧 Humidity", val:`${humidity}%`, sub:"Relative humidity"},
                    {lbl:"💨 Wind", val:`${windSpeed} ${speedUnit}`, sub:windDir(windDeg)},
                    {lbl:"👁️ Visibility", val:`${(visibility/1000).toFixed(1)} km`, sub:"Clear range"},
                    {lbl:"🌡️ Feels Like", val:`${feelsLike}${tempUnit}`, sub:"Apparent temp"},
                    {lbl:"☁️ Clouds", val:`${cloudCover}%`, sub:"Cloud cover"},
                  ].map(({lbl,val,sub})=>(
                    <div key={lbl} style={S.card}>
                      <div style={S.lbl}>{lbl}</div>
                      <div style={S.val}>{val}</div>
                      <div style={S.sub}>{sub}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* CITIES TAB */}
            {tab==="cities" && (
              <>
                <div style={S.secTitle}>🏙️ Popular India Cities</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:"7px", marginBottom:"18px" }}>
                  {popularIndia.map(c=><button key={c} style={S.cityBtn} onClick={()=>loadCity(c)}>{c}</button>)}
                </div>
                <div style={S.secTitle}>🌿 Popular Karnataka Cities</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:"7px", marginBottom:"18px" }}>
                  {popularKarnataka.map(c=><button key={c} style={S.cityBtn} onClick={()=>loadCity(c)}>{c}</button>)}
                </div>
                <div style={S.secTitle}>🗺️ All Karnataka Cities</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:"7px" }}>
                  {KARNATAKA_CITIES.map(c=><button key={c} style={S.cityBtn} onClick={()=>loadCity(c)}>{c}</button>)}
                </div>
              </>
            )}

            {/* HISTORY */}
            {tab==="history" && (
              <>
                <div style={S.secTitle}>🕐 Recent Searches</div>
                {history.length===0 ? (
                  <div style={{ ...S.card, textAlign:"center", color:"#64748b", padding:"40px" }}>No history yet.</div>
                ) : (
                  <div style={{ display:"grid", gap:"8px" }}>
                    {history.map((h,i)=>(
                      <div key={i} style={{ ...S.card, display:"flex", justifyContent:"space-between", alignItems:"center", cursor:"pointer" }}
                        onClick={()=>{ loadCity(h.searchedAs||h.name); setTab("current"); }}>
                        <div>
                          <div style={{ fontWeight:"700" }}>📍 {h.name}, {h.country}</div>
                          <div style={{ fontSize:"12px", color:"#64748b", marginTop:"2px" }}>Searched at {h.time}</div>
                        </div>
                        <span style={{ color:"#f97316", fontSize:"13px" }}>View →</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          !loading && (
            <div style={{ textAlign:"center", padding:"40px 20px", color:"#64748b" }}>
              <div style={{ fontSize:"58px", marginBottom:"16px" }}>🇮🇳</div>
              <div style={{ fontSize:"17px", marginBottom:"6px" }}>Loading weather...</div>
            </div>
          )
        )}
      </div>
    </div>
  );
}