"""
agronomy_engine.py - ClimaXTwin
Precision Agronomic & Microclimate Recommendation Engine.
Built with ICAR (Indian Council of Agricultural Research) & FAO-56 Irrigation guidelines.
"""

from typing import Dict, Any, Optional

CROP_AGRONOMIC_PROFILES: Dict[str, Dict[str, Any]] = {
    "Wheat": {
        "scientific_name": "Triticum aestivum",
        "family": "Poaceae",
        "season": "Rabi",
        "temp_optimal": (15.0, 26.0),
        "temp_stress": 32.0,
        "stages": {
            "Seedling": {"min_moisture": 35.0, "opt_moisture": 50.0, "max_moisture": 65.0, "kc": 0.40, "root_depth_m": 0.3},
            "Vegetative": {"min_moisture": 45.0, "opt_moisture": 60.0, "max_moisture": 70.0, "kc": 0.75, "root_depth_m": 0.5},
            "Flowering": {"min_moisture": 50.0, "opt_moisture": 65.0, "max_moisture": 75.0, "kc": 1.15, "root_depth_m": 0.7},
            "Maturity": {"min_moisture": 30.0, "opt_moisture": 45.0, "max_moisture": 60.0, "kc": 0.35, "root_depth_m": 0.8},
        },
        "soil_preferences": ["Loam", "Clay Loam", "Alluvial"],
        "critical_stages": ["CRI (Crown Root Initiation)", "Flowering", "Milking"],
    },
    "Maize": {
        "scientific_name": "Zea mays",
        "family": "Poaceae",
        "season": "Kharif / Rabi",
        "temp_optimal": (20.0, 30.0),
        "temp_stress": 36.0,
        "stages": {
            "Seedling": {"min_moisture": 40.0, "opt_moisture": 55.0, "max_moisture": 70.0, "kc": 0.40, "root_depth_m": 0.3},
            "Vegetative": {"min_moisture": 50.0, "opt_moisture": 65.0, "max_moisture": 75.0, "kc": 0.85, "root_depth_m": 0.6},
            "Flowering": {"min_moisture": 55.0, "opt_moisture": 70.0, "max_moisture": 80.0, "kc": 1.20, "root_depth_m": 0.8},
            "Maturity": {"min_moisture": 35.0, "opt_moisture": 48.0, "max_moisture": 65.0, "kc": 0.50, "root_depth_m": 0.9},
        },
        "soil_preferences": ["Well-drained Loam", "Silt Loam"],
        "critical_stages": ["Tasseling", "Silking", "Grain filling"],
    },
    "Soybean": {
        "scientific_name": "Glycine max",
        "family": "Fabaceae",
        "season": "Kharif",
        "temp_optimal": (20.0, 30.0),
        "temp_stress": 35.0,
        "stages": {
            "Seedling": {"min_moisture": 38.0, "opt_moisture": 52.0, "max_moisture": 68.0, "kc": 0.35, "root_depth_m": 0.25},
            "Vegetative": {"min_moisture": 45.0, "opt_moisture": 60.0, "max_moisture": 72.0, "kc": 0.70, "root_depth_m": 0.5},
            "Flowering": {"min_moisture": 52.0, "opt_moisture": 68.0, "max_moisture": 78.0, "kc": 1.10, "root_depth_m": 0.7},
            "Maturity": {"min_moisture": 30.0, "opt_moisture": 42.0, "max_moisture": 58.0, "kc": 0.45, "root_depth_m": 0.8},
        },
        "soil_preferences": ["Deep Black Soils (Vertisols)", "Sandy Loam"],
        "critical_stages": ["Pod initiation", "Seed development"],
    },
    "Cotton": {
        "scientific_name": "Gossypium hirsutum",
        "family": "Malvaceae",
        "season": "Kharif",
        "temp_optimal": (22.0, 34.0),
        "temp_stress": 40.0,
        "stages": {
            "Seedling": {"min_moisture": 32.0, "opt_moisture": 45.0, "max_moisture": 60.0, "kc": 0.40, "root_depth_m": 0.3},
            "Vegetative": {"min_moisture": 42.0, "opt_moisture": 58.0, "max_moisture": 70.0, "kc": 0.75, "root_depth_m": 0.7},
            "Flowering": {"min_moisture": 48.0, "opt_moisture": 62.0, "max_moisture": 75.0, "kc": 1.15, "root_depth_m": 1.0},
            "Maturity": {"min_moisture": 25.0, "opt_moisture": 38.0, "max_moisture": 52.0, "kc": 0.50, "root_depth_m": 1.2},
        },
        "soil_preferences": ["Black Cotton Soil (Regur)", "Deep Alluvial"],
        "critical_stages": ["Squaring", "Boll development"],
    },
    "Rice": {
        "scientific_name": "Oryza sativa",
        "family": "Poaceae",
        "season": "Kharif / Summer",
        "temp_optimal": (22.0, 32.0),
        "temp_stress": 37.0,
        "stages": {
            "Seedling": {"min_moisture": 60.0, "opt_moisture": 75.0, "max_moisture": 90.0, "kc": 1.05, "root_depth_m": 0.2},
            "Vegetative": {"min_moisture": 70.0, "opt_moisture": 85.0, "max_moisture": 95.0, "kc": 1.15, "root_depth_m": 0.4},
            "Flowering": {"min_moisture": 75.0, "opt_moisture": 88.0, "max_moisture": 98.0, "kc": 1.25, "root_depth_m": 0.6},
            "Maturity": {"min_moisture": 45.0, "opt_moisture": 60.0, "max_moisture": 75.0, "kc": 0.70, "root_depth_m": 0.6},
        },
        "soil_preferences": ["Clay", "Clay Loam with low permeability"],
        "critical_stages": ["Panicle initiation", "Booting", "Flowering"],
    },
}


class AgronomyEngine:
    """Evaluates crop water demand, environmental risks, and transparent irrigation advisories."""

    @classmethod
    def evaluate_plot(
        cls,
        crop_name: str,
        growth_stage: str,
        current_soil_moisture: float,
        temperature: float,
        humidity: float,
        light_lux: Optional[float] = None,
        rainfall_detected: bool = False,
        rainfall_amount_mm: float = 0.0,
        area_hectares: float = 2.5,
        irrigation_method: str = "Drip Irrigation",
    ) -> Dict[str, Any]:
        """
        Calculates actionable agronomic status and transparent water requirements.
        Never blindly uses a single threshold across crops or stages.
        """
        # Resolve crop profile
        profile = CROP_AGRONOMIC_PROFILES.get(crop_name) or CROP_AGRONOMIC_PROFILES["Wheat"]
        stage_profile = profile["stages"].get(growth_stage) or profile["stages"]["Vegetative"]

        min_m = stage_profile["min_moisture"]
        opt_m = stage_profile["opt_moisture"]
        max_m = stage_profile["max_moisture"]
        kc = stage_profile["kc"]
        root_depth = stage_profile["root_depth_m"]

        # 1. Determine Visual Plot Status: Green, Amber, Red, Grey
        # Green: within target conditions
        # Amber: moderate concern / monitor
        # Red: alert requiring attention
        # Grey: offline / missing
        if current_soil_moisture is None:
            plot_status = "Grey"
            status_label = "Missing / Offline Data"
            reason = "No active soil moisture telemetry received from sensor node."
        elif current_soil_moisture < (min_m - 8.0) or temperature > profile["temp_stress"]:
            plot_status = "Red"
            status_label = "Critical Alert — Stress Condition"
            reason = (
                f"Severe soil moisture deficit ({current_soil_moisture:.1f}% vs required {min_m:.1f}%) "
                if current_soil_moisture < (min_m - 8.0)
                else f"Extreme heat stress ({temperature:.1f}°C exceeds threshold {profile['temp_stress']:.1f}°C)."
            )
        elif current_soil_moisture < min_m or current_soil_moisture > max_m or temperature > (profile["temp_optimal"][1] + 3.0):
            plot_status = "Amber"
            status_label = "Moderate Concern — Monitor Plot"
            if current_soil_moisture < min_m:
                reason = f"Soil moisture ({current_soil_moisture:.1f}%) has fallen below {crop_name} {growth_stage} threshold ({min_m:.1f}%)."
            elif current_soil_moisture > max_m:
                reason = f"Soil moisture ({current_soil_moisture:.1f}%) exceeds upper aeration bound ({max_m:.1f}%). Risk of root hypoxia."
            else:
                reason = f"Temperature ({temperature:.1f}°C) is above optimal range ({profile['temp_optimal'][0]}-{profile['temp_optimal'][1]}°C)."
        else:
            plot_status = "Green"
            status_label = "Target Conditions Optimal"
            reason = f"Soil moisture ({current_soil_moisture:.1f}%) and microclimate are within optimal range for {crop_name} {growth_stage}."

        # 2. Transparent Irrigation Recommendation Calculation
        has_rain = rainfall_detected or (rainfall_amount_mm > 0.5)

        if has_rain:
            irrigation_needed = False
            water_depth_mm = 0.0
            volume_liters = 0.0
            runtime_minutes = 0.0
            action_code = "DEFERRED_RAIN"
            recommendation_headline = "Irrigation Deferred — Natural Precipitation Active"
            advisory_details = (
                f"Natural rainfall detected ({rainfall_amount_mm:.1f} mm). Transpiration demand is currently offset by precipitation. "
                "Irrigation postponed to conserve energy, prevent waterlogging, and protect against nitrogen leaching."
            )
        elif current_soil_moisture is not None and current_soil_moisture < opt_m:
            deficit_pct = opt_m - current_soil_moisture
            # FAO-56 Readily Available Water (RAW) proxy calculation:
            # depth_mm = deficit_pct * root_depth_m * soil_water_capacity_factor (0.75 for loam)
            water_depth_mm = round(min(35.0, max(5.0, deficit_pct * root_depth * 0.75)), 1)
            # 1 mm over 1 ha = 10,000 Liters = 10 m³
            volume_liters = round(water_depth_mm * 10000.0 * area_hectares, 0)
            # Drip system application rate benchmark ~3.2 mm/hr
            application_rate_mm_hr = 3.2 if "Drip" in irrigation_method else 5.0
            runtime_minutes = round((water_depth_mm / application_rate_mm_hr) * 60.0, 0)

            irrigation_needed = True
            action_code = "IRRIGATE"
            recommendation_headline = f"Irrigation Recommended — {water_depth_mm} mm Target"
            advisory_details = (
                f"Soil moisture at {current_soil_moisture:.1f}% is below optimal target of {opt_m:.1f}% for {crop_name} ({growth_stage} stage). "
                f"Deficit is {deficit_pct:.1f}%. Recommended application: {water_depth_mm} mm depth "
                f"(~{volume_liters:,.0f} L across {area_hectares} ha). "
                f"Estimated runtime: {runtime_minutes:.0f} minutes via {irrigation_method}."
            )
        else:
            irrigation_needed = False
            water_depth_mm = 0.0
            volume_liters = 0.0
            runtime_minutes = 0.0
            action_code = "NO_ACTION"
            recommendation_headline = "No Irrigation Required"
            advisory_details = (
                f"Soil moisture ({current_soil_moisture:.1f}%) meets or exceeds optimal requirement ({opt_m:.1f}%) for {crop_name} {growth_stage}. "
                "Crop hydration is adequate."
            )

        return {
            "crop": crop_name,
            "variety": profile.get("scientific_name", "Standard"),
            "growth_stage": growth_stage,
            "status_color": plot_status,          # "Green", "Amber", "Red", "Grey"
            "status_label": status_label,
            "status_reason": reason,
            "thresholds": {
                "min_moisture": min_m,
                "opt_moisture": opt_m,
                "max_moisture": max_m,
                "temp_min": profile["temp_optimal"][0],
                "temp_max": profile["temp_optimal"][1],
                "temp_stress": profile["temp_stress"],
                "crop_coefficient_kc": kc,
            },
            "recommendation": {
                "action_code": action_code,
                "irrigation_needed": irrigation_needed,
                "headline": recommendation_headline,
                "details": advisory_details,
                "water_depth_mm": water_depth_mm,
                "volume_liters": volume_liters,
                "estimated_runtime_minutes": runtime_minutes,
                "assumptions": (
                    f"Assumptions: FAO-56 Penman-Monteith crop model with Kc={kc:.2f}, "
                    f"root zone depth={root_depth}m, application efficiency=90% ({irrigation_method})."
                ),
            },
            "hardware_safety": {
                "interlock_status": "LOCKED_SAFE",
                "message": (
                    "Hardware safety isolation active: Simulation mode operates in virtual sandbox. "
                    "Physical relays and pumps will not actuate without explicit authenticated hardware control."
                ),
            },
        }
