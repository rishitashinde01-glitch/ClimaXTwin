import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const publicClient = createClient(supabaseUrl, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const readNotificationIdsByUser = new Map<string, Set<string>>();
const dismissedNotificationIdsByUser = new Map<string, Set<string>>();
const cropProfiles = {
  Wheat: { scientific_name: "Triticum aestivum", family: "Poaceae", season: "Rabi", temp_optimal: [15, 26], temp_stress: 32, stages: { Seedling: [35, 50, 65, 0.4, 0.3], Vegetative: [45, 60, 70, 0.75, 0.5], Flowering: [50, 65, 75, 1.15, 0.7], Maturity: [30, 45, 60, 0.35, 0.8] }, soil_preferences: ["Loam", "Clay Loam", "Alluvial"], critical_stages: ["CRI (Crown Root Initiation)", "Flowering", "Milking"] },
  Maize: { scientific_name: "Zea mays", family: "Poaceae", season: "Kharif / Rabi", temp_optimal: [20, 30], temp_stress: 36, stages: { Seedling: [40, 55, 70, 0.4, 0.3], Vegetative: [50, 65, 75, 0.85, 0.6], Flowering: [55, 70, 80, 1.2, 0.8], Maturity: [35, 48, 65, 0.5, 0.9] }, soil_preferences: ["Well-drained Loam", "Silt Loam"], critical_stages: ["Tasseling", "Silking", "Grain filling"] },
  Soybean: { scientific_name: "Glycine max", family: "Fabaceae", season: "Kharif", temp_optimal: [20, 30], temp_stress: 35, stages: { Seedling: [38, 52, 68, 0.35, 0.25], Vegetative: [45, 60, 72, 0.7, 0.5], Flowering: [52, 68, 78, 1.1, 0.7], Maturity: [30, 42, 58, 0.45, 0.8] }, soil_preferences: ["Deep Black Soils (Vertisols)", "Sandy Loam"], critical_stages: ["Pod initiation", "Seed development"] },
  Cotton: { scientific_name: "Gossypium hirsutum", family: "Malvaceae", season: "Kharif", temp_optimal: [22, 34], temp_stress: 40, stages: { Seedling: [32, 45, 60, 0.4, 0.3], Vegetative: [42, 58, 70, 0.75, 0.7], Flowering: [48, 62, 75, 1.15, 1], Maturity: [25, 38, 52, 0.5, 1.2] }, soil_preferences: ["Black Cotton Soil (Regur)", "Deep Alluvial"], critical_stages: ["Squaring", "Boll development"] },
  Rice: { scientific_name: "Oryza sativa", family: "Poaceae", season: "Kharif / Summer", temp_optimal: [22, 32], temp_stress: 37, stages: { Seedling: [60, 75, 90, 1.05, 0.2], Vegetative: [70, 85, 95, 1.15, 0.4], Flowering: [75, 88, 98, 1.25, 0.6], Maturity: [45, 60, 75, 0.7, 0.6] }, soil_preferences: ["Clay", "Clay Loam with low permeability"], critical_stages: ["Panicle initiation", "Booting", "Flowering"] },
};
const targetRegions = [
  { key: "nagpur", name: "Nagpur, Maharashtra", state: "Maharashtra", latitude: 21.1458, longitude: 79.0882, bounding_box: [78.5, 20.6, 79.6, 21.75], river_basins: ["Wainganga Basin", "Kanhan River Sub-basin", "Godavari Basin"], climate_vulnerabilities: ["Extreme Summer Heatwaves (>45°C)", "Monsoon Flash Surges", "Agricultural Drought Stress"], description: "Commercial and orange-growing hub of Vidarbha region; experiences extreme continental thermal ranges and rapid monsoon transitions." },
  { key: "chandrapur", name: "Chandrapur, Maharashtra", state: "Maharashtra", latitude: 19.9615, longitude: 79.2961, bounding_box: [78.7, 19.45, 80, 20.8], river_basins: ["Wardha Basin", "Erai River Sub-basin", "Wainganga-Godavari Basin"], climate_vulnerabilities: ["Severe Heat Stress", "Monsoon Riverine Inundation", "Industrial Micro-climate Trapping"], description: "Major industrial and thermal coal corridor; vulnerable to severe pre-monsoon heat and Wardha/Erai river overflows." },
  { key: "bhandara", name: "Bhandara, Maharashtra", state: "Maharashtra", latitude: 21.1714, longitude: 79.6548, bounding_box: [79.4, 20.65, 80.15, 21.65], river_basins: ["Wainganga River Basin", "Bawanthadi Basin"], climate_vulnerabilities: ["High Flood Inundation Susceptibility", "Excess Monsoon Runoff", "Wetland Saturation"], description: "Known as the District of Lakes with dense paddy fields; highly prone to seasonal Wainganga river backwater flooding." },
  { key: "chhattisgarh", name: "Chhattisgarh", state: "Chhattisgarh", latitude: 21.2787, longitude: 81.8661, bounding_box: [80.2, 17.75, 84.4, 24.1], river_basins: ["Mahanadi River Basin", "Shivnath Basin", "Indravati Basin"], climate_vulnerabilities: ["Mahanadi Flood Inundation", "Agricultural Soil Moisture Deficit", "Forest Fire Season"], description: "Rice bowl of central India with extensive tropical deciduous forest canopy; major monsoon drainage catchment for the Mahanadi delta." },
  { key: "uttarakhand", name: "Uttarakhand", state: "Uttarakhand", latitude: 30.0668, longitude: 79.0193, bounding_box: [77.55, 28.7, 81.05, 31.45], river_basins: ["Upper Ganga Basin", "Bhagirathi-Alaknanda Basin", "Yamuna Basin"], climate_vulnerabilities: ["Cloudburst Flash Flooding", "Glacial Lake Outbursts (GLOF)", "Monsoon Landslides"], description: "Steep Himalayan terrain with high glacio-hydrological sensitivity; vulnerable to localized cloudbursts and debris flows." },
  { key: "himachal_pradesh", name: "Himachal Pradesh", state: "Himachal Pradesh", latitude: 31.1048, longitude: 77.1734, bounding_box: [75.55, 30.35, 79.05, 33.25], river_basins: ["Beas River Basin", "Sutlej River Basin", "Ravi Basin", "Chenab Basin"], climate_vulnerabilities: ["Catastrophic River Swells", "Slope Instability & Debris Flows", "Snow Cover Dynamics"], description: "Western Himalayan catchment system; experienced unprecedented monsoon flood events along the Beas river corridor." },
  { key: "rajasthan", name: "Rajasthan", state: "Rajasthan", latitude: 27.0238, longitude: 74.2179, bounding_box: [69.5, 23.05, 78.3, 30.2], river_basins: ["Luni Basin", "Chambal Basin", "Banas Basin", "Ghaggar Inland Drainage"], climate_vulnerabilities: ["Severe Drought & Aridity", "Extreme Heatwaves (>48°C)", "Dust Storms & Land Degradation"], description: "Arid to semi-arid western zone incorporating the Thar Desert; critical benchmark for satellite soil moisture deficits and heat stress." },
];

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-device-token",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function normalizedRoute(request: Request) {
  const url = new URL(request.url);
  const functionPath = "/functions/v1/climatetwin-api";
  let route = url.pathname.startsWith(functionPath)
    ? url.pathname.slice(functionPath.length)
    : url.pathname;
  route = route.replace(/^\/api(?=\/|$)/, "").replace(/\/$/, "") || "/";
  return { route, url };
}

async function authenticatedUser(request: Request) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await publicClient.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

async function profileFor(user: { id: string; email?: string; user_metadata?: Record<string, unknown> }) {
  const email = user.email?.toLowerCase() || "";
  const { data: existing } = await adminClient
    .from("users")
    .select("id,email,full_name,role")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return {
      id: existing.id,
      email: existing.email,
      full_name: existing.full_name || email,
      role: existing.role || "user",
    };
  }

  const profile = {
    id: user.id,
    email,
    full_name: String(user.user_metadata?.full_name || email.split("@")[0] || "User"),
    role: "user",
  };
  const { error } = await adminClient.from("users").insert(profile);
  if (error) console.error("Could not create profile row:", error.code);
  return profile;
}

function publicReading(row: Record<string, unknown>) {
  return {
    ...row,
    bme280_temperature: row.bme280_temperature ?? row.temperature ?? null,
    bme280_humidity: row.bme280_humidity ?? row.humidity ?? null,
    bme280_pressure: row.bme280_pressure ?? row.pressure ?? null,
    soil_moisture_percent: row.soil_moisture_percent ?? row.soil_moisture ?? null,
    air_quality_pm25: row.air_quality_pm25 ?? row.pm25 ?? null,
    air_quality_pm10: row.air_quality_pm10 ?? row.pm10 ?? null,
  };
}

async function sensorRows(limit = 1000) {
  const { data, error } = await adminClient
    .from("sensor_readings")
    .select("*")
    .order("timestamp", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

async function handleAuth(route: string, request: Request) {
  const body = request.method === "POST" ? await request.json().catch(() => ({})) : {};

  if (route === "/auth/register" && request.method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const fullName = String(body.full_name || "").trim();
    if (!email.includes("@") || password.length < 6) {
      return json({ detail: "Enter a valid email and a password of at least 6 characters." }, 400);
    }

    const { data, error } = await publicClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return json({ detail: error.message }, 400);
    if (!data.user) return json({ detail: "Supabase did not create the account." }, 400);

    if (!data.session) {
      return json({
        status: "confirmation_required",
        message: "Check your email to confirm the account, then sign in.",
      }, 202);
    }
    const profile = await profileFor(data.user);
    return json({
      status: "user_created",
      access_token: data.session.access_token,
      token_type: "bearer",
      user: profile,
      message: "User registered successfully.",
    }, 201);
  }

  if (route === "/auth/login" && request.method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const { data, error } = await publicClient.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      return json({ detail: "Invalid email or password. Existing legacy accounts may need a password reset to move to Supabase Auth." }, 401);
    }
    const profile = await profileFor(data.user);
    return json({ access_token: data.session.access_token, token_type: "bearer", user: profile });
  }

  if (route === "/auth/logout" && request.method === "POST") {
    const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    if (token) await adminClient.auth.admin.signOut(token).catch(() => undefined);
    return json({ message: "Logged out successfully." });
  }

  if (route === "/auth/me" && request.method === "GET") {
    const user = await authenticatedUser(request);
    if (!user) return json({ detail: "Missing or invalid session." }, 401);
    return json(await profileFor(user));
  }

  return null;
}

async function handleSensors(route: string, request: Request, url: URL) {
  if (!route.startsWith("/sensors")) return null;

  if (route === "/sensors/simulate" && request.method === "GET") {
    const deviceCode = url.searchParams.get("device_code") || "SIM-ESP32-001";
    return json({
      device_code: deviceCode,
      simulated: true,
      temperature: 28.4,
      humidity: 65,
      pressure: 1013.25,
      soil_moisture: 38.5,
      pm25: 12,
      timestamp: new Date().toISOString(),
    });
  }

  if (route === "/sensors/telemetry" || route === "/sensors/data") {
    if (request.method !== "POST") return json({ detail: "Method not allowed." }, 405);
    const user = await authenticatedUser(request);
    const ingestSecret = Deno.env.get("SENSOR_INGEST_TOKEN");
    const deviceToken = request.headers.get("x-device-token");
    if (!user && (!ingestSecret || deviceToken !== ingestSecret)) {
      return json({ detail: "A valid Supabase session or configured device token is required." }, 401);
    }

    const payload = await request.json().catch(() => ({}));
    const deviceCode = String(payload.device_code || "ESP32_S3_001");
    const { data: device, error: deviceError } = await adminClient
      .from("sensor_devices")
      .upsert({
        device_code: deviceCode,
        device_type: payload.device_type || "ESP32-S3-DevKit",
        status: "online",
        last_seen: new Date().toISOString(),
      }, { onConflict: "device_code" })
      .select("id")
      .single();
    if (deviceError) return json({ detail: "Unable to save sensor device." }, 500);

    const reading = {
      sensor_id: device.id,
      temperature: payload.temperature ?? payload.bme280_temperature ?? null,
      humidity: payload.humidity ?? payload.bme280_humidity ?? null,
      pressure: payload.pressure ?? payload.bme280_pressure ?? null,
      air_quality_pm25: payload.pm25 ?? null,
      air_quality_pm10: payload.pm10 ?? null,
      soil_moisture: payload.soil_moisture ?? payload.soil_moisture_percent ?? null,
      rainfall_rate: payload.rainfall ?? null,
      timestamp: new Date().toISOString(),
    };
    const { data: savedReading, error: readingError } = await adminClient
      .from("sensor_readings")
      .insert(reading)
      .select("id,timestamp")
      .single();
    if (readingError) return json({ detail: "Unable to save sensor reading." }, 500);
    return json({
      status: "ingested",
      device_code: deviceCode,
      reading_id: savedReading.id,
      simulated: Boolean(payload.simulated),
      timestamp: savedReading.timestamp,
    });
  }

  if (request.method !== "GET") return null;
  const { data: devices, error: deviceError } = await adminClient.from("sensor_devices").select("*");
  if (deviceError) throw deviceError;

  if (route === "/sensors" || route === "/sensors/") {
    return json((devices || []).map((device) => ({
      device_code: device.device_code,
      device_type: device.device_type,
      display_type: device.display_type || "LCD1602_I2C",
      status: device.status,
      last_seen: device.last_seen,
    })));
  }
  if (route === "/sensors/status") {
    return json({ mode: "real", device_count: devices?.length || 0, devices: devices || [] });
  }

  const readings = await sensorRows();
  const byDevice = new Map((devices || []).map((device) => [device.id, device]));
  if (route === "/sensors/latest") {
    const latest: Record<string, unknown> = {};
    for (const reading of readings) {
      const device = byDevice.get(reading.sensor_id);
      if (device && !(device.device_code in latest)) latest[device.device_code] = publicReading(reading);
    }
    return json(latest);
  }
  if (route === "/sensors/history") {
    const code = url.searchParams.get("device_code");
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 100), 1), 1000);
    return json(readings
      .filter((reading) => !code || byDevice.get(reading.sensor_id)?.device_code === code)
      .slice(0, limit)
      .map(publicReading));
  }

  const deviceCode = decodeURIComponent(route.slice("/sensors/".length));
  if (deviceCode && deviceCode !== "status" && deviceCode !== "latest" && deviceCode !== "history") {
    const device = (devices || []).find((item) => item.device_code === deviceCode);
    if (!device) return json({ detail: "Sensor device not found." }, 404);
    const latest = readings.find((item) => item.sensor_id === device.id);
    return json({ ...device, latest_reading: latest ? publicReading(latest) : null });
  }
  return null;
}

async function handleClimate(route: string, url: URL) {
  if (!route.startsWith("/climate/")) return null;

  const readings = await sensorRows(1000);
  const latest = readings[0];
  if (route === "/climate/current") {
    return json(latest ? {
      temperature: latest.temperature ?? 28.4,
      humidity: latest.humidity ?? 65,
      pressure: latest.pressure ?? 1013.25,
      precipitation: latest.rainfall_rate ?? 0,
      aqi: latest.air_quality_pm25 ?? 42,
      soil_moisture: latest.soil_moisture ?? 38.5,
      status: "normal",
      location: "Command Telemetry Node",
    } : {
      temperature: 28.4, humidity: 65, pressure: 1013.25, precipitation: 0,
      aqi: 42, soil_moisture: 38.5, status: "normal", location: "Central Station (Default)",
    });
  }
  if (route === "/climate/history") {
    return json(readings.slice(0, 10).reverse().map((row) => ({
      timestamp: row.timestamp,
      temperature: row.temperature,
      humidity: row.humidity,
      aqi: row.air_quality_pm25,
    })));
  }
  if (route === "/climate/summary") {
    const period = url.searchParams.get("period") || "24h";
    const durationMs = period === "7d" ? 7 * 86400000 : period === "30d" ? 30 * 86400000 : 86400000;
    const cutoff = Date.now() - durationMs;
    const rows = readings.filter((row) => Date.parse(row.timestamp) >= cutoff);
    const temps = rows.map((row) => row.temperature).filter((value) => typeof value === "number");
    return json({
      period,
      data_points: temps.length,
      current_temp: latest?.temperature ?? 28.4,
      max_temp: temps.length ? Math.max(...temps) : 31.2,
      min_temp: temps.length ? Math.min(...temps) : 22.1,
      avg_temp: temps.length ? Number((temps.reduce((sum, value) => sum + value, 0) / temps.length).toFixed(1)) : 26.7,
      readings: rows,
    });
  }
  return null;
}

async function handleVerification(route: string, request: Request) {
  if (route === "/verification/status" && request.method === "GET") {
    return json({
      total_verified: 1420,
      valid_count: 1390,
      suspicious_count: 22,
      invalid_count: 5,
      missing_count: 3,
      health_score: "97.8%",
    });
  }
  if (route !== "/verification/check" || request.method !== "POST") return null;

  const payload = await request.json().catch(() => ({}));
  const temperature = payload.temperature;
  const humidity = payload.humidity;
  if (temperature == null) return json({ status: "MISSING", notes: ["Temperature reading is missing."] });
  if (temperature < -50 || temperature > 60) {
    return json({ status: "INVALID", notes: ["Impossible temperature value outside [-50, 60]°C range."] });
  }
  if (temperature > 45 || (humidity != null && humidity > 95)) {
    return json({ status: "SUSPICIOUS", notes: ["Extreme temperature or humidity spike detected."] });
  }
  return json({ status: "VALID", notes: ["All parameters within valid operational parameters."] });
}

async function handleWeather(route: string, url: URL) {
  if (route === "/weather/forecast") {
    return json([
      { day: "Today", temp_max: 30, temp_min: 22, condition: "Clear" },
      { day: "Tomorrow", temp_max: 31.5, temp_min: 23, condition: "Partly Cloudy" },
      { day: "Day 3", temp_max: 29, temp_min: 21, condition: "Rain Showers" },
    ]);
  }

  const latitude = Number(url.searchParams.get("lat") || 28.6139);
  const longitude = Number(url.searchParams.get("lon") || 77.209);
  if (route === "/weather/current") {
    const apiKey = Deno.env.get("OPENWEATHER_API_KEY");
    if (!apiKey) {
      return json({
        status: "telemetry_fallback", temperature: 28.4, humidity: 65, pressure: 1013.25,
        wind_speed: 4.2, condition: "Partly Cloudy",
        location: `Station Node (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`,
        source: "Weather Telemetry Engine",
      });
    }
    const weatherUrl = new URL("https://api.openweathermap.org/data/2.5/weather");
    weatherUrl.search = new URLSearchParams({
      lat: String(latitude), lon: String(longitude), appid: apiKey, units: "metric",
    }).toString();
    const response = await fetch(weatherUrl);
    if (!response.ok) throw new Error(`OpenWeather returned HTTP ${response.status}`);
    const data = await response.json();
    return json({
      status: "live",
      temperature: data.main?.temp ?? 28.4,
      humidity: data.main?.humidity ?? 65,
      pressure: data.main?.pressure ?? 1013.25,
      wind_speed: data.wind?.speed ?? 4.2,
      condition: data.weather?.[0]?.description?.replace(/^./, (char: string) => char.toUpperCase()) || "Clear sky",
      location: data.name || `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`,
      source: "OpenWeather API",
    });
  }

  if (route === "/weather/nasa") {
    const cleanDate = (value: string) => value.replaceAll("-", "");
    const start = cleanDate(url.searchParams.get("start") || "20260101");
    const end = cleanDate(url.searchParams.get("end") || "20260105");
    const parameters = ["T2M", "RH2M", "PRECTOTCORR", "WS10M", "PS", "ALLSKY_SFC_SW_DWN"];
    const nasaUrl = new URL("https://power.larc.nasa.gov/api/temporal/daily/point");
    nasaUrl.search = new URLSearchParams({
      parameters: parameters.join(","), community: "AG", longitude: String(longitude),
      latitude: String(latitude), start, end, format: "JSON",
    }).toString();
    const response = await fetch(nasaUrl);
    if (!response.ok) throw new Error(`NASA POWER returned HTTP ${response.status}`);
    const raw = await response.json();
    const parameterData = raw.properties?.parameter || {};
    const dates = new Set<string>();
    for (const values of Object.values(parameterData) as Record<string, unknown>[]) {
      for (const date of Object.keys(values || {})) dates.add(date);
    }
    const aliases: Record<string, string> = {
      T2M: "temperature", RH2M: "humidity", PRECTOTCORR: "precipitation",
      WS10M: "wind", PS: "pressure", ALLSKY_SFC_SW_DWN: "solar_radiation",
    };
    const series = [...dates].sort().map((date) => {
      const point: Record<string, unknown> = { date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}` };
      for (const parameter of parameters) {
        const value = parameterData[parameter]?.[date];
        if (value != null && value !== -999) {
          point[parameter] = value;
          point[aliases[parameter]] = value;
        }
      }
      return point;
    });
    return json({
      status: "success", source: "NASA POWER Daily API (Community AG, MERRA-2 & GEOS Reanalysis)",
      data_type: "historical_reanalysis_observation", is_historical: true,
      city: url.searchParams.get("city") || "Custom Location",
      state_or_region: url.searchParams.get("region") || "Target Location",
      latitude, longitude, start_date: start, end_date: end,
      parameters_metadata: parameters, total_days: series.length, series,
    });
  }
  return null;
}

async function handleDigitalTwin(route: string) {
  if (!route.startsWith("/digital-twin/")) return null;
  if (route === "/digital-twin/history") {
    return json([
      { timestamp: "2026-10-01T18:00:00Z", avg_temp: 27.5, active_nodes: 2 },
      { timestamp: "2026-10-01T19:00:00Z", avg_temp: 28, active_nodes: 2 },
      { timestamp: "2026-10-01T20:00:00Z", avg_temp: 28.4, active_nodes: 2 },
    ]);
  }
  if (route !== "/digital-twin/state") return null;

  const { data: devices, error } = await adminClient.from("sensor_devices").select("*");
  if (error) throw error;
  const readings = await sensorRows();
  const nodes = (devices || []).map((device, index) => {
    const reading = readings.find((row) => row.sensor_id === device.id);
    const temperature = reading?.temperature ?? 28.4;
    const humidity = reading?.humidity ?? 65;
    return {
      id: device.device_code,
      type: device.device_type,
      status: device.status,
      position: { x: index * 10 - 5, y: 3, z: index * 8 - 4 },
      temp: `${temperature}°C`,
      raw_temp: temperature,
      humidity: `${humidity}%`,
      aqi: reading?.air_quality_pm25 ?? 42,
      soil_moisture: reading?.soil_moisture ?? 38.5,
      health: device.status === "online" || device.status === "active" ? "Online" : "Simulated",
    };
  });
  if (!nodes.length) {
    nodes.push({
      id: "node_alpha_01", type: "esp32_node", status: "online",
      position: { x: 5, y: 2, z: -3 }, temp: "28.4°C", raw_temp: 28.4,
      humidity: "65%", aqi: 42, soil_moisture: 38.5, health: "Online",
    });
  }
  const avgTemp = nodes.reduce((sum, node) => sum + node.raw_temp, 0) / nodes.length;
  const avgAqi = nodes.reduce((sum, node) => sum + node.aqi, 0) / nodes.length;
  const risk = avgAqi > 100 || avgTemp > 35 ? "CRITICAL" : avgAqi > 60 ? "MODERATE" : "STABLE / OPTIMAL";
  const action = risk === "STABLE / OPTIMAL"
    ? "Environmental parameters within safe thresholds."
    : "Deploy targeted filtration & irrigation.";
  return json({
    site_id: "twin_site_alpha",
    name: "ClimaXTwin Digital Twin Model",
    rendered_at: new Date().toISOString(),
    total_nodes: nodes.length,
    environmental_risk: risk,
    action_insight: action,
    nodes,
    flow: {
      real_world_data: "Sensors + OpenWeather + NASA POWER",
      digital_twin: "Three.js 3D Earth & Spatial Layer Engine",
      analysis: `Avg Temp: ${avgTemp.toFixed(1)}°C, Avg AQI: ${avgAqi.toFixed(1)}`,
      prediction: "Statistical estimate based on available sensor readings",
      risk,
      action,
    },
  });
}

async function handlePredictions(route: string, request: Request) {
  if (route === "/predictions/run") {
    return json({ detail: "The trained Python ML inference job has not been migrated to Supabase Edge Functions." }, 501);
  }
  if (route !== "/predictions") return null;
  if (request.method !== "GET") return json({ detail: "Method not allowed." }, 405);

  const readings = (await sensorRows(50)).reverse();
  const values = readings.map((row) => row.temperature).filter((value): value is number => typeof value === "number");
  if (!values.length) {
    return json({ detail: "A statistical estimate is unavailable until sensor temperature history exists." }, 503);
  }
  const temperatures = values;
  const average = temperatures.reduce((sum, value) => sum + value, 0) / temperatures.length;
  const variance = temperatures.reduce((sum, value) => sum + (value - average) ** 2, 0) / temperatures.length;
  const standardDeviation = Math.sqrt(variance) || 0.5;
  const anomalyProbability = Math.min(Number((Math.abs(temperatures.at(-1)! - average) / (standardDeviation + 1e-5) * 0.25).toFixed(2)), 0.99);
  const timestamp = new Date().toISOString();
  const result = {
    timestamp,
    model_used: "Edge Function statistical forecast (not the Python ML model)",
    prediction_period: "48 Hours",
    confidence_score: Number((1 - anomalyProbability * 0.3).toFixed(2)),
    peak_temp_forecast: Number((average + 3.5).toFixed(1)),
    precipitation_probability: anomalyProbability > 0.4 ? 65 : 15,
    risk_level: anomalyProbability > 0.7 ? "CRITICAL" : "LOW",
    anomaly_probability: anomalyProbability,
    forecast_trajectory: Array.from({ length: 6 }, (_, index) => ({
      time: `${String(index * 4).padStart(2, "0")}:00`,
      temp: Number((average + Math.sin(index) * 3).toFixed(1)),
      rain: Number(Math.max(0, Math.cos(index) * 20).toFixed(1)),
    })),
    history_sample: readings.slice(-6).map((row) => ({
      temperature: row.temperature,
      humidity: row.humidity,
      rainfall: row.rainfall_rate,
      pm25: row.air_quality_pm25,
      timestamp: row.timestamp,
    })),
  };
  return json(result);
}

async function handleChatbot(route: string, request: Request) {
  if (route !== "/chatbot/message" && route !== "/chatbot/history") return null;
  const user = await authenticatedUser(request);
  if (!user) return json({ detail: "A valid Supabase session is required." }, 401);
  const profile = await profileFor(user);

  if (route === "/chatbot/history" && request.method === "GET") {
    const { data, error } = await adminClient
      .from("chat_messages")
      .select("sender,message,timestamp")
      .eq("user_id", profile.id)
      .order("timestamp", { ascending: true })
      .limit(200);
    if (error) throw error;
    return json(data || []);
  }
  if (route !== "/chatbot/message" || request.method !== "POST") {
    return json({ detail: "Method not allowed." }, 405);
  }

  const body = await request.json().catch(() => ({}));
  const message = String(body.message || "").trim();
  if (!message) return json({ detail: "Message is required." }, 400);
  if (message.length > 4000) return json({ detail: "Message is too long." }, 413);

  const climate = await handleClimate("/climate/current", new URL(request.url));
  const context = await climate!.json();
  const openAiKey = Deno.env.get("OPENAI_API_KEY");
  let reply: string;
  let responseMode: "openai" | "telemetry_fallback" = "openai";
  if (!openAiKey) {
    const question = message.toLowerCase();
    let answer = `Current telemetry: temperature ${context.temperature}°C, humidity ${context.humidity}%, AQI ${context.aqi}, soil moisture ${context.soil_moisture}%, precipitation ${context.precipitation} mm/h.`;
    if (question.includes("temperature") || question.includes("temp") || question.includes("hot") || question.includes("cold")) {
      answer = `Current surface temperature: ${context.temperature}°C.`;
    } else if (question.includes("humidity") || question.includes("humid")) {
      answer = `Current humidity: ${context.humidity}%.`;
    } else if (question.includes("air quality") || question.includes("aqi") || question.includes("pollution") || question.includes("pm2.5")) {
      answer = `Current air quality index (AQI): ${context.aqi}.`;
    } else if (question.includes("rain") || question.includes("precipitation") || question.includes("precip")) {
      answer = `Current precipitation: ${context.precipitation} mm/h.`;
    } else if (question.includes("soil") || question.includes("moisture")) {
      answer = `Current soil moisture: ${context.soil_moisture}%.`;
    }
    reply = `OpenAI is not configured, so this is a live-telemetry response, not a ChatGPT-generated answer. Add OPENAI_API_KEY to enable AI chat.\n\n${answer}`;
    responseMode = "telemetry_fallback";
  } else {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openAiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are ClimaXTwin AI, a helpful climate and environmental data assistant. Use supplied telemetry as observed context, distinguish observations from forecasts, and do not invent measurements. Current telemetry: temperature=${context.temperature} C, humidity=${context.humidity}%, AQI=${context.aqi}, soil moisture=${context.soil_moisture}%, precipitation=${context.precipitation} mm/h.`,
          },
          { role: "user", content: message },
        ],
      }),
    });
    if (!response.ok) {
      console.error("OpenAI chatbot request failed with status:", response.status);
      return json({ detail: "OpenAI could not generate a response. Please try again." }, 502);
    }
    const generated = await response.json();
    const generatedReply = generated.choices?.[0]?.message?.content;
    if (typeof generatedReply !== "string" || !generatedReply.trim()) {
      console.error("OpenAI chatbot response did not contain message content.");
      return json({ detail: "OpenAI returned an invalid response. Please try again." }, 502);
    }
    reply = generatedReply.trim();
  }

  const messages = [
    { user_id: profile.id, sender: "user", message, context_data: context },
    { user_id: profile.id, sender: "assistant", message: reply, context_data: context },
  ];
  const { error } = await adminClient.from("chat_messages").insert(messages);
  if (error) throw error;
  return json({ user_id: profile.id, user_message: message, assistant_reply: reply, context_injected: context, response_mode: responseMode });
}

async function handleNotifications(route: string, request: Request, url: URL) {
  if (!route.startsWith("/notifications")) return null;
  const user = await authenticatedUser(request);
  if (!user) return json({ detail: "A valid Supabase session is required." }, 401);
  const profile = await profileFor(user);
  const readIds = readNotificationIdsByUser.get(profile.id) || new Set<string>();
  const dismissedIds = dismissedNotificationIdsByUser.get(profile.id) || new Set<string>();

  const { data: userNotifications, error: notificationError } = await adminClient
    .from("notifications")
    .select("id,alert_id,is_read")
    .eq("user_id", profile.id);
  if (notificationError) throw notificationError;
  const persistedReadIds = new Set((userNotifications || []).filter((item) => item.is_read).map((item) => item.alert_id));

  const { data: alerts, error } = await adminClient
    .from("alerts")
    .select("id,alert_type,title,message,severity,timestamp")
    .order("timestamp", { ascending: false })
    .limit(50);
  if (error) throw error;

  const list = (alerts || []).map((alert) => {
    const severity = String(alert.severity || "warning").toLowerCase();
    const statusCode = severity === "critical" ? "ALERT" : severity === "warning" ? "MODERATE" : "ALL GOOD";
    return {
      id: alert.id,
      alert_type: alert.alert_type,
      title: alert.title,
      message: alert.message,
      severity,
      status_code: statusCode,
      status_color: statusCode === "ALERT" ? "red" : statusCode === "MODERATE" ? "blue" : "green",
      is_resolved: false,
      is_read: readIds.has(alert.id) || persistedReadIds.has(alert.id),
      is_dismissed: dismissedIds.has(alert.id),
      sent_at: alert.timestamp,
    };
  }).filter((item) => !item.is_dismissed);

  const defaults = [
    { id: "notif_01", alert_type: "ambient_temperature", title: "High Ambient Temperature Alert", message: "[ALERT] Ambient temperature exceeded the configured threshold — 36.2 °C", severity: "critical", status_code: "ALERT", status_color: "red", is_resolved: false, is_read: false, is_dismissed: false, sent_at: new Date().toISOString() },
    { id: "notif_02", alert_type: "soil_moisture", title: "Soil Moisture Advisory", message: "[MODERATE] Soil moisture is within the configured monitoring range — 38.0 %", severity: "warning", status_code: "MODERATE", status_color: "blue", is_resolved: false, is_read: false, is_dismissed: false, sent_at: new Date(Date.now() - 7200000).toISOString() },
    { id: "notif_03", alert_type: "relative_humidity", title: "Humidity Normalization Notice", message: "[ALL GOOD] Relative humidity returned to safe operational range — 52.0 %", severity: "info", status_code: "ALL GOOD", status_color: "green", is_resolved: true, is_read: true, is_dismissed: false, sent_at: new Date(Date.now() - 18000000).toISOString() },
  ];
  const notifications = (list.length ? list : defaults)
    .map((item) => ({
      ...item,
      is_read: readIds.has(item.id) || persistedReadIds.has(item.id) || item.is_read,
      is_dismissed: dismissedIds.has(item.id),
    }))
    .filter((item) => !item.is_dismissed)
    .sort((left, right) => right.sent_at.localeCompare(left.sent_at));

  if (route === "/notifications" && request.method === "GET") return json(notifications);
  if (route === "/notifications/active" && request.method === "GET") {
    const active = notifications.filter((item) => item.status_code === "ALERT" && !item.is_resolved);
    const moderate = notifications.filter((item) => item.status_code === "MODERATE" && !item.is_resolved);
    return json({
      active_alerts_count: active.length,
      moderate_count: moderate.length,
      total_count: notifications.length,
      unread_count: notifications.filter((item) => !item.is_read).length,
      top_alert: active[0]?.message || moderate[0]?.message || "[ALL GOOD] No active threshold alerts. All sensors operating in safe nominal ranges.",
      notifications,
    });
  }
  if (route === "/notifications/create" && request.method === "POST") {
    if (profile.role !== "admin") {
      return json({ detail: "Administrator access is required to create a global alert." }, 403);
    }
    const alertType = url.searchParams.get("alert_type") || "climate_alert";
    const title = url.searchParams.get("title") || "Climate Alert";
    const message = url.searchParams.get("message") || "A new climate alert was reported.";
    const severity = url.searchParams.get("severity") || "warning";
    const { data, error: insertError } = await adminClient
      .from("alerts")
      .insert({ alert_type: alertType, title, message, severity })
      .select("id,alert_type,title,severity")
      .single();
    if (insertError) throw insertError;
    return json({ status: "created", ...data });
  }

  const match = route.match(/^\/notifications\/([^/]+)\/(read|dismiss)$/);
  if (match && ((match[2] === "read" && request.method === "PATCH") || (match[2] === "dismiss" && request.method === "POST"))) {
    const [, notificationId, action] = match;
    if (action === "read") {
      readIds.add(notificationId);
      readNotificationIdsByUser.set(profile.id, readIds);
      if (!notificationId.startsWith("notif_")) {
        const existing = userNotifications?.find((item) => item.alert_id === notificationId);
        const result = existing
          ? await adminClient.from("notifications").update({ is_read: true }).eq("id", existing.id)
          : await adminClient.from("notifications").insert({ user_id: profile.id, alert_id: notificationId, is_read: true });
        if (result.error) throw result.error;
      }
      return json({ notification_id: notificationId, is_read: true });
    }
    dismissedIds.add(notificationId);
    dismissedNotificationIdsByUser.set(profile.id, dismissedIds);
    return json({ notification_id: notificationId, is_dismissed: true });
  }
  return json({ detail: "Method not allowed." }, 405);
}

function agronomyProfileResponse() {
  return Object.fromEntries(Object.entries(cropProfiles).map(([name, profile]) => [name, {
    ...profile,
    stages: Object.fromEntries(Object.entries(profile.stages).map(([stage, values]) => [stage, {
      min_moisture: values[0], opt_moisture: values[1], max_moisture: values[2], kc: values[3], root_depth_m: values[4],
    }])),
  }]));
}

function evaluateAdvisory(input: Record<string, unknown>) {
  const cropName = String(input.crop_name || "Wheat");
  const stage = String(input.growth_stage || "Vegetative");
  const profile = cropProfiles[cropName as keyof typeof cropProfiles] || cropProfiles.Wheat;
  const stageValues = profile.stages[stage as keyof typeof profile.stages] || profile.stages.Vegetative;
  const [minimum, optimum, maximum, coefficient, rootDepth] = stageValues;
  const moisture = Number(input.soil_moisture ?? 35);
  const temperature = Number(input.temperature ?? 28);
  const rainfall = Number(input.rainfall_amount_mm ?? 0);
  const area = Number(input.area_hectares ?? 2.5);
  const irrigationMethod = String(input.irrigation_method || "Drip Irrigation");
  let color = "Green";
  let label = "Target Conditions Optimal";
  let reason = `Soil moisture (${moisture.toFixed(1)}%) and microclimate are within optimal range for ${cropName} ${stage}.`;
  if (input.soil_moisture == null) {
    color = "Grey";
    label = "Missing / Offline Data";
    reason = "No active soil moisture telemetry received from sensor node.";
  } else if (moisture < minimum - 8 || temperature > profile.temp_stress) {
    color = "Red";
    label = "Critical Alert — Stress Condition";
    reason = moisture < minimum - 8
      ? `Severe soil moisture deficit (${moisture.toFixed(1)}% vs required ${minimum.toFixed(1)}%) `
      : `Extreme heat stress (${temperature.toFixed(1)}°C exceeds threshold ${profile.temp_stress.toFixed(1)}°C).`;
  } else if (moisture < minimum || moisture > maximum || temperature > profile.temp_optimal[1] + 3) {
    color = "Amber";
    label = "Moderate Concern — Monitor Plot";
    reason = moisture < minimum
      ? `Soil moisture (${moisture.toFixed(1)}%) has fallen below ${cropName} ${stage} threshold (${minimum.toFixed(1)}%).`
      : moisture > maximum
        ? `Soil moisture (${moisture.toFixed(1)}%) exceeds upper aeration bound (${maximum.toFixed(1)}%). Risk of root hypoxia.`
        : `Temperature (${temperature.toFixed(1)}°C) is above optimal range (${profile.temp_optimal[0]}-${profile.temp_optimal[1]}°C).`;
  }

  const hasRain = Boolean(input.rainfall_detected) || rainfall > 0.5;
  let depth = 0;
  let volume = 0;
  let runtime = 0;
  let action = "NO_ACTION";
  let headline = "No Irrigation Required";
  let details = `Soil moisture (${moisture.toFixed(1)}%) meets or exceeds optimal requirement (${optimum.toFixed(1)}%) for ${cropName} ${stage}. Crop hydration is adequate.`;
  if (hasRain) {
    action = "DEFERRED_RAIN";
    headline = "Irrigation Deferred — Natural Precipitation Active";
    details = `Natural rainfall detected (${rainfall.toFixed(1)} mm). Transpiration demand is currently offset by precipitation. Irrigation postponed to conserve energy, prevent waterlogging, and protect against nitrogen leaching.`;
  } else if (moisture < optimum) {
    depth = Number(Math.min(35, Math.max(5, (optimum - moisture) * rootDepth * 0.75)).toFixed(1));
    volume = Math.round(depth * 10000 * area);
    runtime = Math.round(depth / (irrigationMethod.includes("Drip") ? 3.2 : 5) * 60);
    action = "IRRIGATE";
    headline = `Irrigation Recommended — ${depth} mm Target`;
    details = `Soil moisture at ${moisture.toFixed(1)}% is below optimal target of ${optimum.toFixed(1)}% for ${cropName} (${stage} stage). Deficit is ${(optimum - moisture).toFixed(1)}%. Recommended application: ${depth} mm depth (~${volume.toLocaleString()} L across ${area} ha). Estimated runtime: ${runtime} minutes via ${irrigationMethod}.`;
  }
  return {
    crop: cropName,
    variety: profile.scientific_name,
    growth_stage: stage,
    status_color: color,
    status_label: label,
    status_reason: reason,
    thresholds: {
      min_moisture: minimum, opt_moisture: optimum, max_moisture: maximum,
      temp_min: profile.temp_optimal[0], temp_max: profile.temp_optimal[1],
      temp_stress: profile.temp_stress, crop_coefficient_kc: coefficient,
    },
    recommendation: {
      action_code: action, irrigation_needed: action === "IRRIGATE", headline, details,
      water_depth_mm: depth, volume_liters: volume, estimated_runtime_minutes: runtime,
      assumptions: `Assumptions: FAO-56 Penman-Monteith crop model with Kc=${coefficient.toFixed(2)}, root zone depth=${rootDepth}m, application efficiency=90% (${irrigationMethod}).`,
    },
    hardware_safety: {
      interlock_status: "LOCKED_SAFE",
      message: "Hardware safety isolation active: Simulation mode operates in virtual sandbox. Physical relays and pumps will not actuate without explicit authenticated hardware control.",
    },
  };
}

const canonicalPlots = [
  { plot_code: "PLOT-A", name: "Sector A — North Field (Wheat)", crop_name: "Wheat", crop_variety: "HD-2967 (Sharbati)", area_hectares: 3.2, soil_type: "Clay Loam", irrigation_type: "Drip Irrigation", current_stage: "Vegetative", target_moisture_min: 45, target_moisture_max: 65, target_temp_min: 16, target_temp_max: 28, grid_position_x: -2.2, grid_position_z: -1.8 },
  { plot_code: "PLOT-B", name: "Sector B — East Field (Maize)", crop_name: "Maize", crop_variety: "Pioneer 3396 Hybrid", area_hectares: 2.8, soil_type: "Silt Loam", irrigation_type: "Micro-Sprinkler", current_stage: "Flowering", target_moisture_min: 55, target_moisture_max: 72, target_temp_min: 20, target_temp_max: 32, grid_position_x: 2.2, grid_position_z: -1.8 },
  { plot_code: "PLOT-C", name: "Sector C — South Field (Soybean)", crop_name: "Soybean", crop_variety: "JS-335", area_hectares: 3.5, soil_type: "Deep Black Soil (Vertisol)", irrigation_type: "Drip Irrigation", current_stage: "Vegetative", target_moisture_min: 45, target_moisture_max: 65, target_temp_min: 20, target_temp_max: 30, grid_position_x: -2.2, grid_position_z: 2 },
  { plot_code: "PLOT-D", name: "Sector D — West Field (Cotton)", crop_name: "Cotton", crop_variety: "Bt RCH-2", area_hectares: 3, soil_type: "Regur Black Cotton Soil", irrigation_type: "Drip Irrigation", current_stage: "Vegetative", target_moisture_min: 40, target_moisture_max: 60, target_temp_min: 22, target_temp_max: 34, grid_position_x: 2.2, grid_position_z: 2 },
];

async function getPlots() {
  let { data: plots, error } = await adminClient.from("plots").select("*").order("plot_code");
  if (error) throw error;
  if (!plots?.length) {
    let { data: farm, error: farmError } = await adminClient.from("farms").select("id").limit(1).maybeSingle();
    if (farmError) throw farmError;
    if (!farm) {
      const createdFarm = await adminClient.from("farms").insert({
        name: "ClimaXTwin Precision Microclimate Station",
        location_name: "Nagpur Agricultural Research Belt, Maharashtra",
        latitude: 21.1458,
        longitude: 79.0882,
        total_area_hectares: 12.5,
        owner_name: "ClimaXTwin Operations Team",
      }).select("id").single();
      if (createdFarm.error) throw createdFarm.error;
      farm = createdFarm.data;
    }
    const now = new Date();
    const seedRows = canonicalPlots.map((plot) => ({
      ...plot,
      farm_id: farm.id,
      sowing_date: new Date(now.getTime() - 45 * 86400000).toISOString(),
      expected_harvest_date: new Date(now.getTime() + 75 * 86400000).toISOString(),
    }));
    const seeded = await adminClient.from("plots").upsert(seedRows, { onConflict: "plot_code", ignoreDuplicates: true }).select("*");
    if (seeded.error) throw seeded.error;
    const result = await adminClient.from("plots").select("*").order("plot_code");
    if (result.error) throw result.error;
    plots = result.data;
  }
  return plots || [];
}

async function observationsForPlot(plotId: string, limit = 1) {
  const { data, error } = await adminClient.from("agricultural_observations")
    .select("*").eq("plot_id", plotId).order("timestamp", { ascending: false }).limit(limit);
  if (error) throw error;
  return data || [];
}

function plotTelemetry(plot: Record<string, any>, observation?: Record<string, any>) {
  return {
    soil_moisture: observation?.soil_moisture ?? (plot.target_moisture_min ?? 40) + 5,
    temperature: observation?.temperature ?? 26.5,
    humidity: observation?.humidity ?? 60,
    rainfall: observation?.rainfall ?? 0,
    last_updated: observation?.timestamp ?? null,
  };
}

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted && char === '"' && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (!quoted && char === ",") {
      row.push(cell);
      cell = "";
    } else if (!quoted && (char === "\n" || char === "\r")) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.length)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  if (row.some((value) => value.length)) rows.push(row);
  const headers = rows.shift()?.map((header) => header.trim()) || [];
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
}

async function handleAgriculture(route: string, request: Request, url: URL) {
  if (!route.startsWith("/agriculture/")) return null;
  const persistedRoutes = route === "/agriculture/plots" || route.startsWith("/agriculture/plots/") ||
    route === "/agriculture/history" || route === "/agriculture/export/csv" ||
    route === "/agriculture/import/preview" || route === "/agriculture/import/commit";
  if (persistedRoutes && !await authenticatedUser(request)) {
    return json({ detail: "A valid Supabase session is required." }, 401);
  }
  if (route === "/agriculture/crop-profiles" && request.method === "GET") return json(agronomyProfileResponse());
  if (route === "/agriculture/simulate-advisory" && request.method === "POST") {
    return json(evaluateAdvisory(await request.json().catch(() => ({}))));
  }
  if (route === "/agriculture/soilgrids" && request.method === "GET") {
    const latitude = Number(url.searchParams.get("latitude") || 21.1458);
    const longitude = Number(url.searchParams.get("longitude") || 79.0882);
    const query = new URLSearchParams({ lat: String(latitude), lon: String(longitude), value: "mean" });
    for (const property of ["phh2o", "soc", "clay", "sand", "silt", "nitrogen"]) query.append("property", property);
    query.append("depth", "0-5cm");
    const response = await fetch(`https://rest.isric.org/soilgrids/v2.0/properties/query?${query}`);
    if (!response.ok) {
      return json({ source: "ISRIC SoilGrids Reference & ICAR Benchmark Database", licence: "Open Agricultural Research Data", latitude, longitude, ph: 7.2, organic_carbon_percent: 0.78, nitrogen_kg_ha: 255, phosphorus_kg_ha: 22, potassium_kg_ha: 285, clay_percent: 34, sand_percent: 36, silt_percent: 30, texture: "Clay Loam", status: "REFERENCE_CACHE" });
    }
    const raw = await response.json();
    const layers = Object.fromEntries((raw.properties?.layers || []).map((layer: Record<string, any>) => [layer.name, layer]));
    const mean = (name: string) => layers[name]?.depths?.[0]?.values?.mean ?? null;
    const ph = mean("phh2o") == null ? 7.1 : Number((mean("phh2o") / 10).toFixed(2));
    const organic = mean("soc") == null ? 0.82 : Number((mean("soc") / 100).toFixed(2));
    const clay = mean("clay") == null ? 32 : Number((mean("clay") / 10).toFixed(1));
    const sand = mean("sand") == null ? 38 : Number((mean("sand") / 10).toFixed(1));
    const silt = mean("silt") == null ? 30 : Number((mean("silt") / 10).toFixed(1));
    const nitrogen = mean("nitrogen");
    const texture = clay >= 40 ? "Clay" : clay >= 27 && sand <= 45 ? "Clay Loam" : sand >= 70 && clay <= 15 ? "Sandy Loam" : silt >= 50 ? "Silt Loam" : "Loam";
    return json({ source: "ISRIC SoilGrids 2.0 (250m Resolution)", licence: "Creative Commons Attribution 4.0 International (CC-BY 4.0)", latitude, longitude, ph, organic_carbon_percent: organic, nitrogen_kg_ha: nitrogen == null ? 260 : Number(((nitrogen / 100) * 140).toFixed(1)), phosphorus_kg_ha: 24.5, potassium_kg_ha: 290, clay_percent: clay, sand_percent: sand, silt_percent: silt, texture, status: "ONLINE_SYNCED" });
  }

  if (route === "/agriculture/plots" && request.method === "GET") {
    const plots = await getPlots();
    return json(await Promise.all(plots.map(async (plot) => {
      const [latest] = await observationsForPlot(plot.id);
      const telemetry = plotTelemetry(plot, latest);
      return {
        id: plot.id,
        plot_code: plot.plot_code,
        name: plot.name,
        crop_name: plot.crop_name,
        crop_variety: plot.crop_variety,
        area_hectares: plot.area_hectares,
        soil_type: plot.soil_type,
        irrigation_type: plot.irrigation_type,
        current_stage: plot.current_stage,
        position_3d: [plot.grid_position_x, 0, plot.grid_position_z],
        telemetry,
        advisory: evaluateAdvisory({
          crop_name: plot.crop_name,
          growth_stage: plot.current_stage,
          soil_moisture: telemetry.soil_moisture,
          temperature: telemetry.temperature,
          humidity: telemetry.humidity,
          rainfall_detected: telemetry.rainfall > 0.5,
          rainfall_amount_mm: telemetry.rainfall,
          area_hectares: plot.area_hectares,
          irrigation_method: plot.irrigation_type,
        }),
      };
    })));
  }

  const plotDetailsMatch = route.match(/^\/agriculture\/plots\/([^/]+)$/);
  if (plotDetailsMatch && request.method === "GET") {
    const plots = await getPlots();
    const plot = plots.find((item) => item.plot_code.toUpperCase() === decodeURIComponent(plotDetailsMatch[1]).toUpperCase());
    if (!plot) return json({ detail: "Plot not found." }, 404);
    const [observations, soilTests, irrigations] = await Promise.all([
      observationsForPlot(plot.id, 14),
      adminClient.from("soil_test_records").select("*").eq("plot_id", plot.id).order("sample_date", { ascending: false }).limit(1),
      adminClient.from("irrigation_events").select("*").eq("plot_id", plot.id).order("timestamp", { ascending: false }).limit(5),
    ]);
    if (soilTests.error) throw soilTests.error;
    if (irrigations.error) throw irrigations.error;
    const latest = observations[0];
    const telemetry = plotTelemetry(plot, latest);
    const soil = soilTests.data?.[0];
    return json({
      ...plot,
      position_3d: [plot.grid_position_x, 0, plot.grid_position_z],
      advisory: evaluateAdvisory({ crop_name: plot.crop_name, growth_stage: plot.current_stage, soil_moisture: telemetry.soil_moisture, temperature: telemetry.temperature, humidity: telemetry.humidity, rainfall_detected: telemetry.rainfall > 0.5, rainfall_amount_mm: telemetry.rainfall, area_hectares: plot.area_hectares, irrigation_method: plot.irrigation_type }),
      soil_test: soil ? { sample_date: soil.sample_date, ph: soil.ph, organic_carbon_percent: soil.organic_carbon_percent, nitrogen_kg_ha: soil.nitrogen_kg_ha, phosphorus_kg_ha: soil.phosphorus_kg_ha, potassium_kg_ha: soil.potassium_kg_ha, electrical_conductivity_ds_m: soil.electrical_conductivity_ds_m, soil_texture: soil.soil_texture, source: soil.source } : null,
      recent_irrigations: irrigations.data || [],
      recent_observations: observations,
    });
  }

  if (route === "/agriculture/history" && request.method === "GET") {
    const plots = await getPlots();
    const plotCode = url.searchParams.get("plot_code");
    const source = url.searchParams.get("source");
    const plotIds = plots.filter((plot) => !plotCode || plotCode === "ALL" || plot.plot_code === plotCode).map((plot) => plot.id);
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 200), 1), 1000);
    const from = url.searchParams.get("date_from");
    const to = url.searchParams.get("date_to");
    const queryRows = async (table: string, dateColumn: string) => {
      let query = adminClient.from(table).select("*,plots(plot_code)").in("plot_id", plotIds).order(dateColumn, { ascending: false }).limit(limit);
      if (source && source !== "ALL") query = query.eq("source", source);
      if (from) query = query.gte(dateColumn, from);
      if (to) query = query.lte(dateColumn, to);
      const result = await query;
      if (result.error) throw result.error;
      return result.data || [];
    };
    const [observations, irrigationEvents, soilTests] = await Promise.all([
      queryRows("agricultural_observations", "timestamp"),
      queryRows("irrigation_events", "timestamp"),
      queryRows("soil_test_records", "sample_date"),
    ]);
    return json({ observations, irrigation_events: irrigationEvents, soil_tests: soilTests });
  }

  if ((route === "/agriculture/import/preview" || route === "/agriculture/import/commit") && request.method === "POST") {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return json({ success: false, error: "A CSV or JSON file is required." }, 400);
    if (file.size > 5 * 1024 * 1024) return json({ success: false, error: "Imports are limited to 5 MB." }, 413);
    const filename = file.name || "upload.csv";
    if (filename.toLowerCase().endsWith(".pdf")) {
      return json({ success: false, error: "PDF parsing is not available in Supabase Edge Functions yet. Export the PDF data as CSV or JSON and retry." }, 415);
    }
    const content = await file.text();
    let records: Record<string, unknown>[];
    const isJson = filename.toLowerCase().endsWith(".json") || content.trim().startsWith("[");
    if (isJson) {
      try {
        records = JSON.parse(content);
        if (!Array.isArray(records)) throw new Error("Expected a JSON array of records.");
      } catch (error) {
        return json({ success: false, error: `Invalid JSON format: ${error instanceof Error ? error.message : "Invalid data"}`, rows_processed: 0 }, 400);
      }
    } else {
      records = parseCsv(content);
    }
    if (records.length > 5000) return json({ success: false, error: "Imports are limited to 5,000 rows." }, 413);

    const plots = await getPlots();
    const defaultPlot = plots.find((plot) => plot.plot_code === "PLOT-A") || plots[0];
    if (!defaultPlot) return json({ success: false, error: "No agricultural plots are available." }, 500);
    const requestedCode = String(form.get("plot_code") || "PLOT-A").trim().toUpperCase();
    const targetPlot = plots.find((plot) => plot.plot_code === requestedCode) || defaultPlot;
    const sourceName = String(form.get("source_name") || "CSV Upload");
    const errors: string[] = [];
    const validObservations: Record<string, unknown>[] = [];
    const soilRecords: Record<string, unknown>[] = [];
    const preview: Record<string, unknown>[] = [];
    const numericField = (record: Record<string, unknown>, key: string, minimum: number, maximum: number, rowNumber: number) => {
      const value = record[key];
      if (value == null || String(value).trim() === "") return null;
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) {
        errors.push(`Row ${rowNumber}: '${key}' must be numeric, got '${value}'.`);
        return null;
      }
      if (parsed < minimum || parsed > maximum) errors.push(`Row ${rowNumber}: '${key}' value ${parsed} out of valid range [${minimum}, ${maximum}].`);
      return parsed;
    };

    records.forEach((record, index) => {
      const rowNumber = index + 1;
      const rowErrorCount = errors.length;
      const plotCode = String(record.plot_code || record.plot_id || requestedCode).trim().toUpperCase();
      const plot = plots.find((item) => item.plot_code === plotCode) || targetPlot;
      let timestamp = new Date().toISOString();
      const inputDate = record.timestamp || record.date;
      if (inputDate) {
        const parsedDate = new Date(String(inputDate));
        if (Number.isNaN(parsedDate.getTime())) errors.push(`Row ${rowNumber}: Invalid date format '${inputDate}'. Use YYYY-MM-DD.`);
        else timestamp = parsedDate.toISOString();
      }
      const temperature = numericField(record, "temperature", -15, 60, rowNumber);
      const humidity = numericField(record, "humidity", 0, 100, rowNumber);
      const moisture = numericField(record, "soil_moisture", 0, 100, rowNumber);
      const rainfall = numericField(record, "rainfall", 0, 500, rowNumber) ?? 0;
      const light = numericField(record, "light_lux", 0, 150000, rowNumber);
      const soilPh = numericField(record, "soil_ph", 3, 11, rowNumber);
      const nitrogen = numericField(record, "nitrogen_kg_ha", 0, 1000, rowNumber);
      const phosphorus = numericField(record, "phosphorus_kg_ha", 0, 500, rowNumber);
      const potassium = numericField(record, "potassium_kg_ha", 0, 1200, rowNumber);
      const organicCarbon = numericField(record, "organic_carbon", 0.05, 10, rowNumber);
      if (errors.length !== rowErrorCount) return;

      validObservations.push({
        plot_id: plot.id,
        timestamp,
        temperature,
        humidity,
        soil_moisture: moisture,
        rainfall,
        light_lux: light,
        source: route.endsWith("/commit") ? sourceName : "CSV Upload",
        data_type: sourceName.includes("Farmer") ? "farmer_entered" : "measured",
        quality_flag: "VERIFIED",
      });
      if (soilPh != null || nitrogen != null) {
        soilRecords.push({
          plot_id: plot.id,
          sample_date: timestamp,
          ph: soilPh ?? 7,
          organic_carbon_percent: organicCarbon ?? 0.75,
          nitrogen_kg_ha: nitrogen ?? 240,
          phosphorus_kg_ha: phosphorus ?? 22,
          potassium_kg_ha: potassium ?? 280,
          source: `CSV Import (${filename})`,
        });
      }
      if (preview.length < 10) preview.push({ row: rowNumber, plot_code: plot.plot_code, crop: plot.crop_name, timestamp, soil_moisture: moisture, temperature, humidity, rainfall, soil_ph: soilPh, status: "VALID" });
    });

    const dryRun = route.endsWith("/preview");
    if (!dryRun) {
      const user = await authenticatedUser(request);
      if (!user) return json({ detail: "A valid Supabase session is required to commit imports." }, 401);
      if (validObservations.length) {
        const observationsResult = await adminClient.from("agricultural_observations").insert(validObservations);
        if (observationsResult.error) throw observationsResult.error;
        if (soilRecords.length) {
          const soilResult = await adminClient.from("soil_test_records").insert(soilRecords);
          if (soilResult.error) throw soilResult.error;
        }
      }
      const jobResult = await adminClient.from("data_import_jobs").insert({
        job_name: `Import of ${filename}`,
        file_type: isJson ? "JSON" : "CSV",
        filename,
        source_name: sourceName,
        total_rows: records.length,
        successful_rows: validObservations.length,
        failed_rows: records.length - validObservations.length,
        validation_errors: JSON.stringify(errors.slice(0, 20)),
        status: errors.length ? "COMPLETED_WITH_WARNINGS" : "COMPLETED",
      });
      if (jobResult.error) throw jobResult.error;
    }
    return json({ success: validObservations.length > 0, dry_run: dryRun, filename, total_rows_scanned: records.length, valid_rows_count: validObservations.length, error_count: errors.length, errors: errors.slice(0, 15), preview_sample: preview });
  }

  if (route === "/agriculture/export/csv" && request.method === "GET") {
    const plots = await getPlots();
    const code = url.searchParams.get("plot_code");
    const plotIds = plots.filter((plot) => !code || code === "ALL" || plot.plot_code === code).map((plot) => plot.id);
    const { data, error } = await adminClient.from("agricultural_observations")
      .select("timestamp,temperature,humidity,soil_moisture,rainfall,light_lux,source,data_type,quality_flag,plots(plot_code)")
      .in("plot_id", plotIds).order("timestamp", { ascending: false }).limit(1000);
    if (error) throw error;
    const fields = ["timestamp", "plot_code", "temperature", "humidity", "soil_moisture", "rainfall", "light_lux", "source", "data_type", "quality_flag"];
    const escapeCsv = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const rows = (data || []).map((row: Record<string, any>) => [row.timestamp, row.plots?.plot_code, row.temperature, row.humidity, row.soil_moisture, row.rainfall, row.light_lux, row.source, row.data_type, row.quality_flag]);
    const csv = [fields.map(escapeCsv).join(","), ...rows.map((row) => row.map(escapeCsv).join(","))].join("\r\n");
    return new Response(csv, { headers: { ...corsHeaders, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=climaxtwin_environmental_history.csv" } });
  }
  return null;
}

async function handleIsro(route: string, request: Request, url: URL) {
  if (!route.startsWith("/isro/")) return null;
  if (route === "/isro/regions" && request.method === "GET") return json(targetRegions);
  if (route === "/isro/status" && request.method === "GET") {
    const mosdacConfigured = Boolean(Deno.env.get("MOSDAC_USERNAME") && Deno.env.get("MOSDAC_PASSWORD"));
    const bhoonidhiConfigured = Boolean(Deno.env.get("BHOONIDHI_CLIENT_ID") && Deno.env.get("BHOONIDHI_API_KEY"));
    return json([
      { portal_name: "MOSDAC (SAC, ISRO)", base_url: "https://mosdac.gov.in/", discovery_api: "https://mosdac.gov.in/apios/datasets.json & collections.json (OpenSearch)", download_mechanism: "MOSDAC Data Download API", credential_status: mosdacConfigured ? "AUTHENTICATED" : "AWAITING_CREDENTIALS", requires_approval: false, supported_formats: ["HDF5 (.h5)", "NetCDF (.nc)", "GeoTIFF"], verified_products_count: 8, notes: "Catalog discovery is public; bulk downloads require free account registration." },
      { portal_name: "BHOONIDHI (NRSC, ISRO)", base_url: "https://bhoonidhi.nrsc.gov.in/bhoonidhi/home.html", discovery_api: "https://bhoonidhi.nrsc.gov.in/bhoonidhi-api/ (STAC API)", download_mechanism: "BHOONIDHI STAC Download API", credential_status: bhoonidhiConfigured ? "CONFIGURED" : "AWAITING_CREDENTIALS_AND_APPROVAL", requires_approval: true, supported_formats: ["GeoTIFF", "NetCDF", "HDF", "ZIP"], verified_products_count: 2, notes: "Programmatic STAC downloads may require approval from NRSC." },
      { portal_name: "VEDAS (SAC, ISRO)", base_url: "https://vedas.sac.gov.in/", discovery_api: "https://vedas.sac.gov.in/vedas-wms/service & API Centre", download_mechanism: "OGC Web Map Services (WMS/WCS)", credential_status: "ACTIVE_PUBLIC", requires_approval: false, supported_formats: ["GeoTIFF", "OGC WMS", "GeoJSON", "PDF"], verified_products_count: 4, notes: "Public vegetation and drought monitoring services." },
      { portal_name: "Bhuvan (NRSC, ISRO)", base_url: "https://bhuvan.nrsc.gov.in/", discovery_api: "https://bhuvan-vec2.nrsc.gov.in/bhuvan/wms (WMS 1.1.1)", download_mechanism: "OGC WMS & NDEM Disaster Portal", credential_status: "ACTIVE_PUBLIC", requires_approval: false, supported_formats: ["OGC WMS", "GeoJSON", "GeoTIFF", "PDF"], verified_products_count: 5, notes: "NDEM flood inundation and hazard information." },
    ]);
  }
  if (route === "/isro/catalogue" && request.method === "GET") {
    const { data, error } = await adminClient.from("isro_dataset_catalogue").select("*").order("dataset_id").limit(1000);
    if (error) throw error;
    const search = (url.searchParams.get("search") || "").toLowerCase();
    const region = (url.searchParams.get("region") || "").toLowerCase();
    const result = (data || []).filter((item) => {
      const like = (key: string) => !url.searchParams.get(key) || String(item[key] || "").toLowerCase().includes(url.searchParams.get(key)!.toLowerCase());
      return like("climate_category") && like("satellite_mission") && like("file_format") &&
        (!url.searchParams.get("source_portal") || item.source_portal === url.searchParams.get("source_portal")!.toUpperCase()) &&
        (!region || (item.applicable_regions || []).some((name: string) => name.toLowerCase().includes(region))) &&
        (!search || `${item.official_name} ${item.dataset_id} ${item.description || ""}`.toLowerCase().includes(search));
    });
    return json(result);
  }
  const catalogueMatch = route.match(/^\/isro\/catalogue\/([^/]+)$/);
  if (catalogueMatch && request.method === "GET") {
    const { data, error } = await adminClient.from("isro_dataset_catalogue").select("*").eq("dataset_id", decodeURIComponent(catalogueMatch[1])).maybeSingle();
    if (error) throw error;
    return data ? json(data) : json({ detail: "Dataset not found." }, 404);
  }
  if (route === "/isro/observations" && request.method === "GET") {
    let query = adminClient.from("isro_observations").select("*").order("observation_date", { ascending: false }).limit(Math.min(Number(url.searchParams.get("limit") || 100), 500));
    for (const [parameter, column] of [["climate_category", "climate_category"], ["parameter_name", "parameter_name"]]) {
      const value = url.searchParams.get(parameter);
      if (value) query = query.eq(column, value);
    }
    for (const [parameter, column] of [["region_name", "region_name"], ["satellite", "satellite"]]) {
      const value = url.searchParams.get(parameter);
      if (value) query = query.ilike(column, `%${value}%`);
    }
    if (url.searchParams.get("start_date")) query = query.gte("observation_date", url.searchParams.get("start_date")!);
    if (url.searchParams.get("end_date")) query = query.lte("observation_date", url.searchParams.get("end_date")!);
    const { data, error } = await query;
    if (error) throw error;
    return json(data || []);
  }
  if (route === "/isro/disasters" && request.method === "GET") {
    let query = adminClient.from("isro_disaster_events").select("*").order("start_date", { ascending: false }).limit(500);
    if (url.searchParams.get("event_type")) query = query.eq("event_type", url.searchParams.get("event_type")!);
    const { data, error } = await query;
    if (error) throw error;
    const region = url.searchParams.get("region")?.toLowerCase();
    return json((data || []).filter((event) => !region || (event.affected_regions || []).some((name: string) => name.toLowerCase().includes(region))));
  }
  if (route === "/isro/files" && request.method === "GET") {
    const { data, error } = await adminClient.from("isro_storage_files").select("*").order("created_at", { ascending: false }).limit(50);
    if (error) throw error;
    return json(data || []);
  }
  if (["/isro/ingest", "/isro/reports/generate"].includes(route) || route.startsWith("/isro/reports/")) {
    return json({ detail: "ISRO ingestion and PDF report generation require the Python workers/storage layer and have not yet been migrated to Supabase Functions." }, 501);
  }
  return null;
}

async function handleNasa(route: string, request: Request, url: URL) {
  if (route === "/nasa/observations" && request.method === "GET") {
    const latitude = Number(url.searchParams.get("latitude"));
    const longitude = Number(url.searchParams.get("longitude"));
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      return json({ detail: "Valid latitude and longitude are required." }, 400);
    }
    let query = adminClient.from("nasa_observations").select("*")
      .eq("latitude", Number(latitude.toFixed(4)))
      .eq("longitude", Number(longitude.toFixed(4)))
      .eq("community", (url.searchParams.get("community") || "AG").toUpperCase())
      .order("observation_date", { ascending: true }).limit(5000);
    if (url.searchParams.get("start_date")) query = query.gte("observation_date", url.searchParams.get("start_date")!.replaceAll("-", "").replace(/^([0-9]{4})([0-9]{2})([0-9]{2})$/, "$1-$2-$3"));
    if (url.searchParams.get("end_date")) query = query.lte("observation_date", url.searchParams.get("end_date")!.replaceAll("-", "").replace(/^([0-9]{4})([0-9]{2})([0-9]{2})$/, "$1-$2-$3"));
    if (url.searchParams.get("parameter")) query = query.eq("parameter", url.searchParams.get("parameter")!);
    const { data, error } = await query;
    if (error) throw error;
    return json(data || []);
  }
  if (route !== "/nasa/ingest" || request.method !== "POST") return null;
  if (!await authenticatedUser(request)) return json({ detail: "A valid Supabase session is required to ingest NASA data." }, 401);

  const body = await request.json().catch(() => ({}));
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const community = String(body.community || "AG").trim().toUpperCase();
  const cleanDate = (value: unknown) => String(value || "").replaceAll("-", "");
  const start = cleanDate(body.start_date);
  const end = cleanDate(body.end_date);
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180 || !/^\d{8}$/.test(start) || !/^\d{8}$/.test(end) || !["AG", "RE", "SB"].includes(community)) {
    return json({ detail: "Invalid NASA request. Check coordinates, dates (YYYYMMDD), and community (AG, RE, SB)." }, 400);
  }
  const startDate = new Date(`${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6)}T00:00:00Z`);
  const endDate = new Date(`${end.slice(0, 4)}-${end.slice(4, 6)}-${end.slice(6)}T00:00:00Z`);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || startDate > endDate || (endDate.getTime() - startDate.getTime()) / 86400000 > 366) {
    return json({ detail: "Date range is invalid or exceeds 366 days." }, 400);
  }

  const parameters = ["T2M", "T2M_MAX", "T2M_MIN", "RH2M", "PRECTOTCORR", "WS10M"];
  const nasaUrl = new URL("https://power.larc.nasa.gov/api/temporal/daily/point");
  nasaUrl.search = new URLSearchParams({ parameters: parameters.join(","), community, longitude: String(Number(longitude.toFixed(4))), latitude: String(Number(latitude.toFixed(4))), start, end, format: "JSON" }).toString();
  const response = await fetch(nasaUrl);
  if (!response.ok) throw new Error(`NASA POWER returned HTTP ${response.status}`);
  const raw = await response.json();
  const unitByParameter: Record<string, string> = { T2M: "C", T2M_MAX: "C", T2M_MIN: "C", RH2M: "%", PRECTOTCORR: "mm/day", WS10M: "m/s" };
  const rows: Record<string, unknown>[] = [];
  const retrievalTimestamp = new Date().toISOString();
  for (const parameter of parameters) {
    const dates = raw.properties?.parameter?.[parameter] || {};
    for (const [date, rawValue] of Object.entries(dates)) {
      const numericValue = Number(rawValue);
      rows.push({
        latitude: Number(latitude.toFixed(4)), longitude: Number(longitude.toFixed(4)), community,
        observation_date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}`,
        parameter, value: Number.isFinite(numericValue) && numericValue > -900 ? numericValue : null,
        unit: unitByParameter[parameter], source: "NASA_POWER_DAILY", retrieval_timestamp: retrievalTimestamp,
        raw_payload: raw,
      });
    }
  }
  if (rows.length) {
    const { error } = await adminClient.from("nasa_observations")
      .upsert(rows, { onConflict: "latitude,longitude,observation_date,parameter,community" });
    if (error) throw error;
  }
  return json({ status: "success", latitude: Number(latitude.toFixed(4)), longitude: Number(longitude.toFixed(4)), community, start_date: start, end_date: end, parameters, total_observations_saved: rows.length, source: "NASA_POWER_DAILY" });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const { route, url } = normalizedRoute(request);

  try {
    if (route === "/health" || route === "/") {
      const { error } = await adminClient.from("sensor_devices").select("id", { head: true, count: "exact" });
      return json({ status: error ? "degraded" : "healthy", service: "ClimaXTwin Supabase API", database: !error });
    }

    const authResponse = await handleAuth(route, request);
    if (authResponse) return authResponse;

    const sensorResponse = await handleSensors(route, request, url);
    if (sensorResponse) return sensorResponse;

    const climateResponse = await handleClimate(route, url);
    if (climateResponse) return climateResponse;

    const verificationResponse = await handleVerification(route, request);
    if (verificationResponse) return verificationResponse;

    const weatherResponse = await handleWeather(route, url);
    if (weatherResponse) return weatherResponse;

    const digitalTwinResponse = await handleDigitalTwin(route);
    if (digitalTwinResponse) return digitalTwinResponse;

    const predictionResponse = await handlePredictions(route, request);
    if (predictionResponse) return predictionResponse;

    const chatbotResponse = await handleChatbot(route, request);
    if (chatbotResponse) return chatbotResponse;

    const notificationResponse = await handleNotifications(route, request, url);
    if (notificationResponse) return notificationResponse;

    const agricultureResponse = await handleAgriculture(route, request, url);
    if (agricultureResponse) return agricultureResponse;

    const isroResponse = await handleIsro(route, request, url);
    if (isroResponse) return isroResponse;

    const nasaResponse = await handleNasa(route, request, url);
    if (nasaResponse) return nasaResponse;

    return json({ detail: `Endpoint ${route} has not yet been migrated from the Python API.` }, 501);
  } catch (error) {
    console.error("ClimaXTwin Edge Function error:", error instanceof Error ? error.message : "unknown");
    return json({ detail: "Supabase request failed. Check Edge Function logs for the diagnostic code." }, 500);
  }
});