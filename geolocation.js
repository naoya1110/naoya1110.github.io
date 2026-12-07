var count = 0

// ---------- 位置ログ ----------
// Start Log で記録開始、Stop Log で停止、Download CSV でダウンロード。
// ページを再読み込みしても消えないよう、記録と記録中かどうかを localStorage に保存する。
const LOG_KEY = "geolocation-log";
const LOGGING_KEY = "geolocation-logging";
let geoLog = loadLog();
let isLogging = localStorage.getItem(LOGGING_KEY) === "true";

function loadLog(){
    try {
        const data = JSON.parse(localStorage.getItem(LOG_KEY));
        return Array.isArray(data) ? data : [];
    } catch (e) {
        return [];
    }
}

function saveLog(){
    try {
        localStorage.setItem(LOG_KEY, JSON.stringify(geoLog));
        localStorage.setItem(LOGGING_KEY, String(isLogging));
    } catch (e) {}
}

function updateLogUi(){
    document.getElementById("startLogBtn").disabled = isLogging;
    document.getElementById("stopLogBtn").disabled = !isLogging;
    document.getElementById("downloadBtn").disabled = isLogging || geoLog.length === 0;
    document.getElementById("logCount").textContent =
        (isLogging ? "REC · " : "") + geoLog.length + " records";
    document.getElementById("logPanel").classList.toggle("recording", isLogging);
}

function startLog(){
    if (geoLog.length > 0 && !confirm("Discard the previous " + geoLog.length + " records and start a new log?")) return;
    geoLog = [];
    isLogging = true;
    saveLog();
    updateLogUi();
}

function stopLog(){
    isLogging = false;
    saveLog();
    updateLogUi();
}

function addLog(position){
    const c = position.coords;
    geoLog.push({
        t: position.timestamp,
        lat: c.latitude,
        lng: c.longitude,
        accuracy: c.accuracy,
        heading: c.heading,
        speed: c.speed,
    });
    saveLog();
    updateLogUi();
}

function pad(n, width = 2){
    return String(n).padStart(width, "0");
}

function formatDateTime(ms){
    const d = new Date(ms);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " "
        + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
}

function csvValue(v){
    return (v === null || v === undefined || Number.isNaN(v)) ? "" : v;
}

function downloadCsv(){
    if (geoLog.length === 0){
        alert("No log data");
        return;
    }
    const header = "datetime,latitude,longitude,accuracy_m,heading_deg,speed_mps";
    const rows = geoLog.map((r) => [
        formatDateTime(r.t), r.lat, r.lng, csvValue(r.accuracy), csvValue(r.heading), csvValue(r.speed)
    ].join(","));
    const csv = [header].concat(rows).join("\r\n") + "\r\n";

    // ファイル名はログ開始時刻
    const d = new Date(geoLog[0].t);
    const filename = "geolocation_" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate())
        + "_" + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + ".csv";

    const blob = new Blob([csv], {type: "text/csv"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function getGeoLocation(){
    if (!("geolocation" in navigator)) {
        setStatus("error", "Geolocation is not supported");
        return;
    }
    navigator.geolocation.watchPosition(geoSuccess, geoError, {"enableHighAccuracy": true, "timeout": 20000, "maximumAge": 2000});
}


function isMissing(value){
    return value === null || value === undefined || Number.isNaN(value);
}

function setText(id, text){
    document.getElementById(id).textContent = text;
}

function setStatus(kind, text){
    document.getElementById("status").className = "status " + kind;
    setText("statusText", text);
}

function geoSuccess(position){
    const c = position.coords;
    const lat = c.latitude;
    const lng = c.longitude;

    setText("lat", lat.toFixed(6));
    setText("lng", lng.toFixed(6));
    setText("accuracy", Math.floor(c.accuracy));

    // heading / speed は停止中や非対応端末では null / NaN になるので "-" と表示する
    const compass = document.getElementById("compass");
    if (isMissing(c.heading)) {
        setText("heading", "-");
        compass.classList.add("unknown");
    } else {
        setText("heading", Math.floor(c.heading));
        compass.classList.remove("unknown");
        compass.style.transform = "rotate(" + c.heading + "deg)";
    }
    if (isMissing(c.speed)) {
        setText("speed", "-");
        setText("speedKmh", " ");
    } else {
        setText("speed", c.speed.toFixed(1));
        setText("speedKmh", (c.speed * 3.6).toFixed(1) + " km/h");
    }

    const maplink = document.getElementById("maplink");
    maplink.href = "https://www.google.com/maps?q=" + lat + "," + lng;
    maplink.classList.remove("disabled");

    count += 1;
    setText("count", "updates: " + count);
    setStatus("live", "Live · " + formatDateTime(position.timestamp).slice(11));

    if (isLogging) addLog(position);
}

function geoError(error){
    const messages = {
        1: "Location permission denied",
        2: "Position unavailable",
        3: "GPS timeout (retrying...)",
    };
    setStatus("error", messages[error.code] || "Geolocation error");
}

updateLogUi()
getGeoLocation()
// setInterval('getGeoLocation()',1000);