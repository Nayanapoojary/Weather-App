const fs = require('fs');

fs.mkdirSync('src/components', { recursive: true });

fs.writeFileSync('.env', 'REACT_APP_WEATHER_API_KEY=439d4b804bc8187953eb36d2a8c26a02\n');

fs.writeFileSync('public/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>ATMOS Weather</title>
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
</head>
<body><div id="root"></div></body>
</html>`);

fs.writeFileSync('src/index.js', `import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
ReactDOM.createRoot(document.getElementById('root')).render(<App />);`);

fs.writeFileSync('src/index.css', `:root{--bg:#060d1f;--surface:#0d1b2e;--surface2:#112240;--border:rgba(100,180,255,0.1);--accent:#38bdf8;--accent2:#fb923c;--accent3:#a78bfa;--text:#e2e8f0;--muted:#64748b;--danger:#f87171;}
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'DM Mono',monospace;background:var(--bg);color:var(--text);min-height:100vh;overflow-x:hidden;}
button,input{font-family:inherit;}
::-webkit-scrollbar{width:4px;height:4px;}
::-webkit-scrollbar-thumb{background:var(--surface2);border-radius:2px;}
.leaflet-container{border-radius:16px;}
.leaflet-tile-pane{filter:brightness(0.85) saturate(1.2);}
`);

fs.writeFileSync('src/App.js', `import React, { useState, useEffect, useCallback } from 'react';
import CurrentWeather from './components/CurrentWeather';
import Forecast from './components/Forecast';
import AirQuality from './components/AirQuality';
import History from './components/History';
import CityMap from './components/CityMap';

const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;
const BASE = 'https://api.openweathermap.org';

async function apiFetch(url) {
  const res = await fetch(url);
  if (res.status === 401) throw new Error('Invalid API key — update your .env file and restart npm start');
  if (res.status === 404) throw new Error('City not found. Try another name.');
  if (!res.ok) throw new Error('API error: ' + res.status);
  return res.json();
}

export default function App() {
  const [tab, setTab]       = useState('current');
  const [query, setQuery]   = useState('Bangalore');
  const [loading, setLoad]  = useState(false);
  const [error, setError]   = useState(null);
  const [weather, setWx]    = useState(null);
  const [forecast, setFore] = useState(null);
  const [air, setAir]       = useState(null);
  const [uv, setUV]         = useState(null);
  const [geo, setGeo]       = useState(null);
  const [history, setHist]  = useState(() => {
    try { return JSON.parse(localStorage.getItem('wx_hist') || '[]'); } catch { return []; }
  });
  const [clock, setClock]   = useState(new Date());
  const [localTime, setLT]  = useState(null);

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!weather) return;
    const t = setInterval(() => {
      const utc = Date.now() + new Date().getTimezoneOffset() * 60000;
      setLT(new Date(utc + weather.timezone * 1000));
    }, 1000);
    return () => clearInterval(t);
  }, [weather]);

  const search = useCallback(async (cityArg) => {
    const city = (cityArg || query).trim();
    if (!city) return;
    setLoad(true); setError(null);
    try {
      const cur = await apiFetch(\`\${BASE}/data/2.5/weather?q=\${encodeURIComponent(city)}&appid=\${API_KEY}&units=metric\`);
      const { lat, lon } = cur.coord;
      const [fore, airData, geoData] = await Promise.all([
        apiFetch(\`\${BASE}/data/2.5/forecast?q=\${encodeURIComponent(city)}&appid=\${API_KEY}&units=metric\`),
        apiFetch(\`\${BASE}/data/2.5/air_pollution?lat=\${lat}&lon=\${lon}&appid=\${API_KEY}\`),
        apiFetch(\`\${BASE}/geo/1.0/direct?q=\${encodeURIComponent(city)}&limit=1&appid=\${API_KEY}\`),
      ]);
      let uvData = null;
      try { uvData = await apiFetch(\`\${BASE}/data/2.5/uvi?lat=\${lat}&lon=\${lon}&appid=\${API_KEY}\`); } catch {}
      setWx(cur); setFore(fore); setAir(airData); setUV(uvData); setGeo(geoData[0] || null);
      const entry = { city:cur.name, country:cur.sys.country, temp:Math.round(cur.main.temp), icon:cur.weather[0].icon, desc:cur.weather[0].description, ts:Date.now() };
      const hist = [entry, ...history.filter(h => h.city !== cur.name)].slice(0, 10);
      localStorage.setItem('wx_hist', JSON.stringify(hist));
      setHist(hist); setTab('current');
    } catch(e) { setError(e.message); }
    finally { setLoad(false); }
  }, [query, history]);

  const detectLocation = () => {
    if (!navigator.geolocation) { setError('Geolocation not supported'); return; }
    setLoad(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude:lat, longitude:lon } = pos.coords;
        const data = await apiFetch(\`\${BASE}/data/2.5/weather?lat=\${lat}&lon=\${lon}&appid=\${API_KEY}&units=metric\`);
        setQuery(data.name); search(data.name);
      } catch(e) { setError(e.message); setLoad(false); }
    }, () => { setError('Location access denied'); setLoad(false); });
  };

  useEffect(() => { search('Bangalore'); }, []); // eslint-disable-line

  const fmt = (d) => d.toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const fmtDate = (d) => d.toLocaleDateString('en-IN', {weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const tabSt = (t) => ({
    background: tab===t ? 'var(--accent)' : 'none',
    color: tab===t ? '#060d1f' : 'var(--muted)',
    border:'none', borderRadius:9, padding:'9px 16px',
    fontFamily:"'Syne',sans-serif", fontSize:'.8rem', fontWeight:600, cursor:'pointer',
  });

  return (
    <div style={{minHeight:'100vh',background:'var(--bg)'}}>
      <div style={{position:'fixed',inset:0,zIndex:0,pointerEvents:'none',background:'radial-gradient(ellipse 80% 50% at 20% 10%,rgba(56,189,248,.06) 0%,transparent 60%),radial-gradient(ellipse 60% 40% at 80% 80%,rgba(167,139,250,.05) 0%,transparent 60%)'}}/>
      <div style={{position:'relative',zIndex:1,maxWidth:1200,margin:'0 auto',padding:'32px 24px 80px'}}>

        {/* HEADER */}
        <header style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:28,flexWrap:'wrap',gap:16}}>
          <div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.8rem',fontWeight:800,letterSpacing:'-.02em'}}>AT<span style={{color:'var(--accent)'}}>M</span>OS</div>
            <div style={{fontSize:'.65rem',color:'var(--muted)',letterSpacing:'.18em',textTransform:'uppercase'}}>Weather Intelligence</div>
          </div>
          <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
            <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:12,padding:'10px 18px',textAlign:'center'}}>
              <div style={{fontSize:'.58rem',color:'var(--muted)',letterSpacing:'.12em',textTransform:'uppercase',marginBottom:2}}>Your Time</div>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.1rem',fontWeight:700,color:'var(--accent)'}}>{fmt(clock)}</div>
              <div style={{fontSize:'.62rem',color:'var(--muted)',marginTop:2}}>{fmtDate(clock)}</div>
            </div>
            {localTime && weather && (
              <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:12,padding:'10px 18px',textAlign:'center'}}>
                <div style={{fontSize:'.58rem',color:'var(--muted)',letterSpacing:'.12em',textTransform:'uppercase',marginBottom:2}}>{weather.name} Time</div>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.1rem',fontWeight:700,color:'var(--accent3)'}}>{fmt(localTime)}</div>
                <div style={{fontSize:'.62rem',color:'var(--muted)',marginTop:2}}>{fmtDate(localTime)}</div>
              </div>
            )}
          </div>
        </header>

        {/* SEARCH */}
        <div style={{marginBottom:24}}>
          <div style={{display:'flex',gap:10}}>
            <input style={{flex:1,background:'var(--surface)',border:'1px solid var(--border)',borderRadius:12,padding:'14px 20px',fontSize:'.95rem',color:'var(--text)',outline:'none'}}
              type="text" placeholder="Search any city... e.g. Mumbai, London, Tokyo"
              value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&search()}/>
            <button onClick={()=>search()} disabled={loading}
              style={{background:'var(--accent)',color:'#060d1f',border:'none',borderRadius:12,padding:'14px 24px',fontFamily:"'Syne',sans-serif",fontSize:'.9rem',fontWeight:700,cursor:'pointer',whiteSpace:'nowrap'}}>
              {loading?'...':'Search'}
            </button>
            <button onClick={detectLocation} title="Use my location"
              style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:12,padding:'14px 16px',color:'var(--accent)',cursor:'pointer',fontSize:'1.1rem'}}>
              📍
            </button>
          </div>
          {error && <div style={{background:'rgba(248,113,113,.1)',border:'1px solid rgba(248,113,113,.3)',borderRadius:10,padding:'12px 16px',color:'var(--danger)',fontSize:'.82rem',marginTop:10}}>⚠ {error}</div>}
        </div>

        {/* TABS */}
        <div style={{display:'flex',gap:4,background:'var(--surface)',borderRadius:12,padding:4,width:'fit-content',marginBottom:24}}>
          {[['current','🌤 Current'],['forecast','📅 Forecast'],['air','💨 Air Quality'],['map','🗺 Live Map'],['history','🕓 History']].map(([t,l])=>(
            <button key={t} style={tabSt(t)} onClick={()=>setTab(t)}>{l}</button>
          ))}
        </div>

        {/* CONTENT */}
        {loading ? (
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:'80px 0',gap:8}}>
            <style>{\`.d{width:10px;height:10px;border-radius:50%;background:var(--accent);animation:b 1.2s infinite ease-in-out}.d:nth-child(2){animation-delay:.2s;background:var(--accent3)}.d:nth-child(3){animation-delay:.4s;background:var(--accent2)}@keyframes b{0%,80%,100%{transform:scale(.5);opacity:.3}40%{transform:scale(1.2);opacity:1}}\`}</style>
            <div className="d"/><div className="d"/><div className="d"/>
          </div>
        ) : <>
          {tab==='current'  && <CurrentWeather data={weather} uv={uv} geo={geo} localTime={localTime}/>}
          {tab==='forecast' && <Forecast data={forecast}/>}
          {tab==='air'      && <AirQuality data={air}/>}
          {tab==='map'      && <CityMap data={weather}/>}
          {tab==='history'  && <History history={history} onSearch={search} onClear={()=>{localStorage.removeItem('wx_hist');setHist([]);}}/>}
        </>}
      </div>
    </div>
  );
}`);

// CityMap component using Leaflet
fs.writeFileSync('src/components/CityMap.js', `import React, { useEffect, useRef } from 'react';

export default function CityMap({ data: c }) {
  const mapRef    = useRef(null);
  const mapInst   = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    // Dynamically load Leaflet
    if (!window.L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => initMap();
      document.head.appendChild(script);
    } else {
      initMap();
    }
    return () => {
      if (mapInst.current) { mapInst.current.remove(); mapInst.current = null; }
    };
  }, []);

  useEffect(() => {
    if (c && mapInst.current && window.L) updateMap();
  }, [c]);

  function initMap() {
    if (!mapRef.current || mapInst.current) return;
    const L = window.L;
    const lat = c ? c.coord.lat : 12.9716;
    const lon = c ? c.coord.lon : 77.5946;

    mapInst.current = L.map(mapRef.current, { zoomControl:true, scrollWheelZoom:true }).setView([lat, lon], 11);

    // Dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      maxZoom: 18,
    }).addTo(mapInst.current);

    if (c) addMarker(lat, lon);
  }

  function addMarker(lat, lon) {
    const L = window.L;
    if (markerRef.current) { markerRef.current.remove(); }
    const icon = L.divIcon({
      className: '',
      html: \`<div style="
        width:48px;height:48px;
        background:radial-gradient(circle,rgba(56,189,248,.9),rgba(56,189,248,.2));
        border:3px solid #38bdf8;border-radius:50%;
        box-shadow:0 0 20px rgba(56,189,248,.8),0 0 40px rgba(56,189,248,.4);
        display:flex;align-items:center;justify-content:center;
        font-size:22px;animation:pulse 2s infinite;
      ">📍</div>
      <style>@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}</style>\`,
      iconSize: [48, 48],
      iconAnchor: [24, 24],
    });
    markerRef.current = L.marker([lat, lon], { icon })
      .addTo(mapInst.current)
      .bindPopup(\`
        <div style="font-family:'DM Mono',monospace;padding:8px;min-width:180px;background:#0d1b2e;color:#e2e8f0;border-radius:8px">
          <div style="font-size:1rem;font-weight:700;margin-bottom:4px">\${c.name}, \${c.sys.country}</div>
          <div style="font-size:.8rem;color:#38bdf8;margin-bottom:4px">\${Math.round(c.main.temp)}°C · \${c.weather[0].description}</div>
          <div style="font-size:.72rem;color:#64748b">🌐 \${c.coord.lat.toFixed(4)}°N, \${c.coord.lon.toFixed(4)}°E</div>
          <div style="font-size:.72rem;color:#64748b">💧 \${c.main.humidity}% humidity</div>
          <div style="font-size:.72rem;color:#64748b">💨 \${(c.wind.speed*3.6).toFixed(1)} km/h wind</div>
        </div>
      \`, { className:'custom-popup' })
      .openPopup();
  }

  function updateMap() {
    if (!c) return;
    const { lat, lon } = c.coord;
    mapInst.current.flyTo([lat, lon], 11, { animate:true, duration:1.5 });
    addMarker(lat, lon);
  }

  if (!c) return (
    <div style={{textAlign:'center',padding:'80px 20px',color:'var(--muted)'}}>
      <div style={{fontSize:'3rem',marginBottom:16}}>🗺</div>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.1rem'}}>Search a city to see its location</div>
    </div>
  );

  return (
    <div style={{animation:'fadeIn .4s ease both'}}>
      <style>{\`
        @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .leaflet-popup-content-wrapper{background:#0d1b2e!important;border:1px solid rgba(56,189,248,.3)!important;border-radius:10px!important;box-shadow:0 8px 32px rgba(0,0,0,.5)!important;}
        .leaflet-popup-tip{background:#0d1b2e!important;}
        .leaflet-popup-content{margin:0!important;}
        .leaflet-control-zoom a{background:#0d1b2e!important;color:#38bdf8!important;border-color:rgba(56,189,248,.2)!important;}
      \`}</style>

      {/* CITY INFO BAR */}
      <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:16,padding:'20px 24px',marginBottom:16,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:16}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <span style={{fontSize:'2rem'}}>📍</span>
          <div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.5rem',fontWeight:800}}>{c.name}<span style={{color:'var(--muted)',fontSize:'1rem',marginLeft:8}}>{c.sys.country}</span></div>
            <div style={{fontSize:'.72rem',color:'var(--muted)',marginTop:2}}>🌐 {c.coord.lat.toFixed(4)}°N, {c.coord.lon.toFixed(4)}°E</div>
          </div>
        </div>
        <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
          {[
            {icon:'🌡',label:'Temp',val:Math.round(c.main.temp)+'°C'},
            {icon:'💧',label:'Humidity',val:c.main.humidity+'%'},
            {icon:'💨',label:'Wind',val:(c.wind.speed*3.6).toFixed(1)+' km/h'},
            {icon:'☁️',label:'Clouds',val:c.clouds.all+'%'},
          ].map(s=>(
            <div key={s.label} style={{background:'var(--surface2)',borderRadius:10,padding:'8px 14px',textAlign:'center'}}>
              <div style={{fontSize:'.6rem',color:'var(--muted)',letterSpacing:'.1em',textTransform:'uppercase'}}>{s.icon} {s.label}</div>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1rem',fontWeight:700,color:'var(--accent)',marginTop:2}}>{s.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* MAP LAYERS ROW */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
        {/* MAIN MAP */}
        <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:16,overflow:'hidden',gridColumn:'1/-1'}}>
          <div style={{padding:'12px 16px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:8}}>
            <span style={{color:'var(--accent)'}}>🗺</span>
            <span style={{fontFamily:"'Syne',sans-serif",fontSize:'.8rem',fontWeight:700,letterSpacing:'.1em',textTransform:'uppercase'}}>Live City Map</span>
            <span style={{marginLeft:'auto',fontSize:'.68rem',color:'var(--muted)'}}>Click marker for details</span>
          </div>
          <div ref={mapRef} style={{height:480,width:'100%'}}/>
        </div>
      </div>

      {/* WEATHER LAYER MAPS (OpenWeatherMap tiles) */}
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:'.72rem',fontWeight:700,letterSpacing:'.16em',textTransform:'uppercase',color:'var(--muted)',marginBottom:12}}>
        Weather Layer Maps
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:14}}>
        {[
          {label:'🌧 Precipitation',layer:'precipitation_new'},
          {label:'☁️ Cloud Cover',layer:'clouds_new'},
          {label:'💨 Wind Speed',layer:'wind_new'},
          {label:'🌡 Temperature',layer:'temp_new'},
        ].map(({label,layer})=>{
          const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;
          const z=6,x=Math.floor((c.coord.lon+180)/360*Math.pow(2,z)),y=Math.floor((1-Math.log(Math.tan(c.coord.lat*Math.PI/180)+1/Math.cos(c.coord.lat*Math.PI/180))/Math.PI)/2*Math.pow(2,z));
          return(
            <div key={layer} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:14,overflow:'hidden'}}>
              <div style={{padding:'10px 14px',borderBottom:'1px solid var(--border)',fontSize:'.78rem',fontWeight:600}}>{label}</div>
              <iframe
                title={label}
                style={{width:'100%',height:200,border:'none',display:'block'}}
                src={\`https://www.openstreetmap.org/export/embed.html?bbox=\${c.coord.lon-2},\${c.coord.lat-2},\${c.coord.lon+2},\${c.coord.lat+2}&layer=mapnik&marker=\${c.coord.lat},\${c.coord.lon}\`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}`);

fs.writeFileSync('src/components/CurrentWeather.js', `import React from 'react';
const iconUrl=(code,size='4x')=>\`https://openweathermap.org/img/wn/\${code}@\${size}.png\`;
const fmtTime=(unix,offset=0)=>new Date((unix+offset)*1000).toUTCString().slice(17,22);
const card={background:'var(--surface)',border:'1px solid var(--border)',borderRadius:14,padding:20};
const uvLabel=(v)=>{if(v<=2)return{label:'Low',color:'#4ade80'};if(v<=5)return{label:'Moderate',color:'#facc15'};if(v<=7)return{label:'High',color:'#fb923c'};if(v<=10)return{label:'Very High',color:'#f87171'};return{label:'Extreme',color:'#e879f9'};};
export default function CurrentWeather({data:c,uv,geo,localTime}){
  if(!c)return(<div style={{textAlign:'center',padding:'80px 20px',color:'var(--muted)'}}><div style={{fontSize:'3rem',marginBottom:16}}>🌤</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.1rem'}}>Search a city to see weather</div></div>);
  const w=c.weather[0];
  const dirs=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  const windDir=dirs[Math.round((c.wind.deg||0)/22.5)%16]||'—';
  const vis=c.visibility?\`\${(c.visibility/1000).toFixed(1)} km\`:'—';
  const uvInfo=uv?uvLabel(uv.value):null;
  const ltStr=localTime?localTime.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):null;
  const ldStr=localTime?localTime.toLocaleDateString('en-IN',{weekday:'long',month:'long',day:'numeric',year:'numeric'}):null;
  const stats=[
    {label:'Humidity',value:c.main.humidity,unit:'%',icon:'💧'},
    {label:'Wind Speed',value:(c.wind.speed*3.6).toFixed(1),unit:' km/h',icon:'💨'},
    {label:'Wind Dir',value:windDir,unit:'',icon:'🧭'},
    {label:'Pressure',value:c.main.pressure,unit:' hPa',icon:'🔵'},
    {label:'Visibility',value:vis,unit:'',icon:'👁'},
    {label:'Cloud Cover',value:c.clouds.all,unit:'%',icon:'☁️'},
    {label:'Sea Level',value:c.main.sea_level||c.main.pressure,unit:' hPa',icon:'🌊'},
    {label:'Ground Level',value:c.main.grnd_level||c.main.pressure,unit:' hPa',icon:'🏔'},
    ...(c.wind.gust?[{label:'Wind Gust',value:(c.wind.gust*3.6).toFixed(1),unit:' km/h',icon:'🌪'}]:[]),
    ...(c.rain?[{label:'Rain (1h)',value:c.rain['1h'],unit:' mm',icon:'🌧'}]:[]),
    ...(c.snow?[{label:'Snow (1h)',value:c.snow['1h'],unit:' mm',icon:'❄️'}]:[]),
    ...(uvInfo?[{label:'UV Index',value:\`\${uv.value} · \${uvInfo.label}\`,unit:'',icon:'☀️',color:uvInfo.color}]:[]),
  ];
  return(
    <div style={{animation:'fadeIn .4s ease both'}}>
      <style>{\`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}\`}</style>
      <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:20,padding:36,marginBottom:20,display:'grid',gridTemplateColumns:'1fr auto',gap:24,position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:-60,right:-60,width:250,height:250,background:'radial-gradient(circle,rgba(56,189,248,.1),transparent 70%)',borderRadius:'50%',pointerEvents:'none'}}/>
        <div>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
            <span style={{color:'var(--accent)'}}>📍</span>
            <span style={{fontFamily:"'Syne',sans-serif",fontSize:'1.9rem',fontWeight:800}}>{c.name}</span>
            <span style={{color:'var(--muted)',fontSize:'.9rem'}}>{c.sys.country}</span>
            {geo&&geo.state&&<span style={{color:'var(--muted)',fontSize:'.78rem'}}>· {geo.state}</span>}
          </div>
          <div style={{fontSize:'.7rem',color:'var(--muted)',marginBottom:14}}>🌐 {c.coord.lat.toFixed(4)}°N, {c.coord.lon.toFixed(4)}°E &nbsp;·&nbsp; UTC{c.timezone>=0?'+':''}{(c.timezone/3600).toFixed(1)}</div>
          {ltStr&&(<div style={{background:'var(--surface2)',borderRadius:10,padding:'10px 16px',marginBottom:14,display:'inline-block'}}>
            <div style={{fontSize:'.58rem',color:'var(--muted)',letterSpacing:'.12em',textTransform:'uppercase',marginBottom:2}}>📍 Local Time in {c.name}</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.4rem',fontWeight:700,color:'var(--accent3)'}}>{ltStr}</div>
            <div style={{fontSize:'.66rem',color:'var(--muted)',marginTop:2}}>{ldStr}</div>
          </div>)}
          <div style={{display:'flex',alignItems:'flex-end',gap:16,marginBottom:6}}>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:'5.5rem',fontWeight:800,color:'var(--accent)',lineHeight:1,letterSpacing:'-.03em'}}>{Math.round(c.main.temp)}<sup style={{fontSize:'2.2rem',verticalAlign:'super'}}>°C</sup></div>
            <div style={{marginBottom:12}}>
              <div style={{fontSize:'.85rem',textTransform:'capitalize',marginBottom:4}}>{w.description}</div>
              <div style={{fontSize:'.76rem',color:'var(--muted)'}}>Feels like {Math.round(c.main.feels_like)}°C</div>
              <div style={{fontSize:'.76rem',color:'var(--muted)'}}>H: {Math.round(c.main.temp_max)}°  L: {Math.round(c.main.temp_min)}°</div>
            </div>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center'}}>
          <img src={iconUrl(w.icon)} alt={w.description} style={{width:140,height:140,filter:'drop-shadow(0 0 24px rgba(56,189,248,.5))'}}/>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:12,marginBottom:16}}>
        {stats.map(s=>(<div key={s.label} style={{...card,transition:'transform .2s'}} onMouseEnter={e=>e.currentTarget.style.transform='translateY(-2px)'} onMouseLeave={e=>e.currentTarget.style.transform='none'}>
          <div style={{fontSize:'.65rem',letterSpacing:'.1em',textTransform:'uppercase',color:'var(--muted)',marginBottom:6}}>{s.icon} {s.label}</div>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.4rem',fontWeight:700,color:s.color||'var(--text)'}}>{s.value}<span style={{fontSize:'.76rem',color:'var(--muted)'}}>{s.unit}</span></div>
        </div>))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:12}}>
        {[{icon:'🌅',label:'Sunrise',value:fmtTime(c.sys.sunrise,c.timezone)},{icon:'🌇',label:'Sunset',value:fmtTime(c.sys.sunset,c.timezone)},{icon:'🌡',label:'Min Temp',value:Math.round(c.main.temp_min)+'°C'},{icon:'🔥',label:'Max Temp',value:Math.round(c.main.temp_max)+'°C'}].map(s=>(
          <div key={s.label} style={{...card,display:'flex',alignItems:'center',gap:14}}>
            <div style={{fontSize:'1.8rem'}}>{s.icon}</div>
            <div><div style={{fontSize:'.62rem',letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>{s.label}</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.2rem',fontWeight:700}}>{s.value}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}`);

fs.writeFileSync('src/components/Forecast.js', `import React from 'react';
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const iconUrl=(code)=>\`https://openweathermap.org/img/wn/\${code}@2x.png\`;
const fmtHour=(unix)=>{const h=new Date(unix*1000).getHours();if(h===0)return'12AM';if(h<12)return h+'AM';if(h===12)return'12PM';return(h-12)+'PM';};
function getDailyForecasts(list){const days={},order=[];list.forEach(item=>{const d=new Date(item.dt*1000),key=d.toDateString();if(!days[key]){days[key]={items:[],date:d};order.push(key);}days[key].items.push(item);});return order.slice(0,7).map(key=>{const d=days[key],temps=d.items.map(i=>i.main.temp),mid=d.items[Math.floor(d.items.length/2)];return{date:d.date,hi:Math.round(Math.max(...temps)),lo:Math.round(Math.min(...temps)),icon:mid.weather[0].icon,desc:mid.weather[0].description,pop:Math.round(Math.max(...d.items.map(i=>i.pop||0))*100)};});}
export default function Forecast({data}){
  if(!data)return<div style={{textAlign:'center',padding:'60px 20px',color:'var(--muted)'}}><div style={{fontSize:'2.5rem',marginBottom:12}}>📅</div><div>Search a city first</div></div>;
  const days=getDailyForecasts(data.list),next24=data.list.slice(0,8);
  const card={background:'var(--surface)',border:'1px solid var(--border)',borderRadius:14};
  const ttl={fontFamily:"'Syne',sans-serif",fontSize:'.7rem',fontWeight:700,letterSpacing:'.16em',textTransform:'uppercase',color:'var(--muted)',marginBottom:12};
  return(<div style={{animation:'fadeIn .4s ease both'}}>
    <style>{\`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}\`}</style>
    <div style={ttl}>7-Day Forecast</div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(145px,1fr))',gap:12,marginBottom:24}}>
      {days.map((d,i)=>(<div key={i} style={{...card,padding:'18px 14px',textAlign:'center'}}>
        <div style={{fontSize:'.7rem',letterSpacing:'.1em',textTransform:'uppercase',color:'var(--muted)',marginBottom:4}}>{i===0?'Today':DAYS[d.date.getDay()]}</div>
        <div style={{fontSize:'.62rem',color:'var(--muted)',marginBottom:8}}>{d.date.toLocaleDateString('en-IN',{month:'short',day:'numeric'})}</div>
        <img src={iconUrl(d.icon)} alt="" style={{width:52,height:52}}/>
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.2rem',fontWeight:700}}>{d.hi}°</div>
        <div style={{fontSize:'.76rem',color:'var(--muted)',marginTop:2}}>{d.lo}°</div>
        <div style={{fontSize:'.64rem',color:'var(--muted)',marginTop:6,textTransform:'capitalize'}}>{d.desc}</div>
        {d.pop>0&&<div style={{fontSize:'.62rem',color:'var(--accent)',marginTop:4}}>💧 {d.pop}%</div>}
      </div>))}
    </div>
    <div style={{...ttl}}>Hourly · Next 24h</div>
    <div style={{display:'flex',gap:10,overflowX:'auto',paddingBottom:10}}>
      {next24.map((h,i)=>(<div key={i} style={{...card,padding:'14px 12px',textAlign:'center',minWidth:84,flexShrink:0}}>
        <div style={{fontSize:'.62rem',color:'var(--muted)',marginBottom:6}}>{fmtHour(h.dt)}</div>
        <img src={iconUrl(h.weather[0].icon)} alt="" style={{width:36,height:36}}/>
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:'.95rem',fontWeight:700,marginTop:4}}>{Math.round(h.main.temp)}°</div>
        <div style={{fontSize:'.58rem',color:'var(--muted)',marginTop:2}}>feels {Math.round(h.main.feels_like)}°</div>
        {h.pop>0&&<div style={{fontSize:'.58rem',color:'var(--accent)',marginTop:3}}>{Math.round(h.pop*100)}%</div>}
      </div>))}
    </div>
  </div>);
}`);

fs.writeFileSync('src/components/AirQuality.js', `import React from 'react';
const aqiInfo=(aqi)=>({label:['','Good','Fair','Moderate','Poor','Very Poor'][aqi]||'?',color:['','#4ade80','#a3e635','#facc15','#fb923c','#f87171'][aqi]||'#64748b',pct:[0,10,30,55,75,95][aqi]||0});
const ADV={1:'Excellent. Great for outdoor activities.',2:'Acceptable. Sensitive people limit exertion.',3:'Moderate. Sensitive groups may feel effects.',4:'Poor. Everyone may experience effects.',5:'Very poor. Health alert for everyone.'};
export default function AirQuality({data}){
  if(!data)return<div style={{textAlign:'center',padding:'60px 20px',color:'var(--muted)'}}><div style={{fontSize:'2.5rem',marginBottom:12}}>💨</div><div>Search a city first</div></div>;
  const {main,components}=data.list[0],aqi=main.aqi,info=aqiInfo(aqi);
  const polls=[{n:'CO',v:components.co,safe:4400},{n:'NO',v:components.no,safe:40},{n:'NO₂',v:components.no2,safe:40},{n:'O₃',v:components.o3,safe:100},{n:'SO₂',v:components.so2,safe:20},{n:'PM2.5',v:components.pm2_5,safe:25},{n:'PM10',v:components.pm10,safe:50},{n:'NH₃',v:components.nh3,safe:200}];
  return(<div style={{animation:'fadeIn .4s ease both'}}>
    <style>{\`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}\`}</style>
    <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:20,padding:32,marginBottom:20,display:'flex',alignItems:'center',gap:32,flexWrap:'wrap'}}>
      <div>
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:'5rem',fontWeight:800,color:info.color,lineHeight:1}}>{aqi}</div>
        <div style={{fontSize:'.7rem',letterSpacing:'.14em',textTransform:'uppercase',color:'var(--muted)',marginTop:4}}>AQI Index</div>
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.3rem',fontWeight:700,color:info.color,marginTop:4}}>{info.label}</div>
        <div style={{fontSize:'.82rem',color:'var(--text)',marginTop:8,maxWidth:280}}>{ADV[aqi]}</div>
      </div>
      <div style={{flex:1,minWidth:220}}>
        <div style={{height:10,background:'var(--surface2)',borderRadius:5,overflow:'hidden',marginBottom:8}}><div style={{height:'100%',width:info.pct+'%',background:info.color,borderRadius:5}}/></div>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:'.6rem'}}><span style={{color:'#4ade80'}}>Good</span><span style={{color:'#a3e635'}}>Fair</span><span style={{color:'#facc15'}}>Moderate</span><span style={{color:'#fb923c'}}>Poor</span><span style={{color:'#f87171'}}>V.Poor</span></div>
      </div>
    </div>
    <div style={{fontFamily:"'Syne',sans-serif",fontSize:'.7rem',fontWeight:700,letterSpacing:'.16em',textTransform:'uppercase',color:'var(--muted)',marginBottom:12}}>Pollutant Breakdown</div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(155px,1fr))',gap:12}}>
      {polls.map(p=>{const pct=Math.min(100,Math.round((p.v/p.safe)*100));const col=pct<50?'#4ade80':pct<80?'#facc15':'#f87171';return(
        <div key={p.n} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:12,padding:16}}>
          <div style={{fontSize:'.65rem',letterSpacing:'.1em',textTransform:'uppercase',color:'var(--muted)',marginBottom:6}}>{p.n}</div>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.3rem',fontWeight:700,color:col}}>{p.v.toFixed(2)}</div>
          <div style={{fontSize:'.6rem',color:'var(--muted)',marginBottom:8}}>μg/m³ · safe &lt;{p.safe}</div>
          <div style={{height:4,background:'var(--surface2)',borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:pct+'%',background:col,borderRadius:2}}/></div>
        </div>
      );})}
    </div>
  </div>);
}`);

fs.writeFileSync('src/components/History.js', `import React from 'react';
const iconUrl=(code)=>\`https://openweathermap.org/img/wn/\${code}@2x.png\`;
const timeAgo=(ts)=>{const d=Math.floor((Date.now()-ts)/1000);if(d<60)return'just now';if(d<3600)return Math.floor(d/60)+'m ago';if(d<86400)return Math.floor(d/3600)+'h ago';return Math.floor(d/86400)+'d ago';};
export default function History({history,onSearch,onClear}){
  if(!history.length)return(<div style={{textAlign:'center',padding:'60px 20px',color:'var(--muted)'}}><div style={{fontSize:'2.5rem',marginBottom:12}}>🕓</div><div style={{fontFamily:"'Syne',sans-serif",fontSize:'1rem'}}>No searches yet</div></div>);
  return(<div style={{animation:'fadeIn .4s ease both'}}>
    <style>{\`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}\`}</style>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:'.7rem',fontWeight:700,letterSpacing:'.16em',textTransform:'uppercase',color:'var(--muted)'}}>{history.length} Recent Searches</div>
      <button onClick={onClear} style={{background:'transparent',border:'1px solid var(--border)',color:'var(--muted)',padding:'7px 14px',fontSize:'.75rem',borderRadius:8,cursor:'pointer',fontFamily:'inherit'}}>Clear All</button>
    </div>
    <div style={{display:'flex',flexDirection:'column',gap:10}}>
      {history.map((h,i)=>(<div key={i} onClick={()=>onSearch(h.city)} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:12,padding:'14px 20px',display:'flex',alignItems:'center',gap:14,cursor:'pointer',transition:'all .15s'}} onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(56,189,248,.3)';e.currentTarget.style.transform='translateX(5px)'}} onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.transform='none'}}>
        <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.2rem',fontWeight:700,color:'var(--muted)',minWidth:24}}>{i+1}</div>
        <img src={iconUrl(h.icon)} alt="" style={{width:44,height:44}}/>
        <div style={{flex:1}}><div style={{fontFamily:"'Syne',sans-serif",fontSize:'1rem',fontWeight:700}}>{h.city} <span style={{fontSize:'.72rem',color:'var(--muted)'}}>{h.country}</span></div><div style={{fontSize:'.7rem',color:'var(--muted)',marginTop:2,textTransform:'capitalize'}}>{h.desc}</div></div>
        <div style={{textAlign:'right'}}><div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.5rem',fontWeight:700,color:'var(--accent)'}}>{h.temp}°C</div><div style={{fontSize:'.65rem',color:'var(--muted)',marginTop:2}}>{timeAgo(h.ts)}</div></div>
      </div>))}
    </div>
  </div>);
}`);

console.log('\n✅ ALL FILES CREATED!\n');
console.log('Run these 2 commands:');
console.log('  npm install leaflet');
console.log('  npm start\n');