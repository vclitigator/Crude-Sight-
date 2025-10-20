
import { OilRig } from './types';

export const TOMORROW_IO_API_KEY = "MXcf9om803DaeSZs6UYgm6IcC8kSquJo";
export const API_URL = "https://api.tomorrow.io/v4/timelines";
export const LOCATION: [number, number] = [25.5, -90.0];

export const INITIAL_USD_CRUDE_PRICE = 85.23;
export const INITIAL_USD_INR_RATE = 83.50;
export const INITIAL_OPEC_TARGET = 42.0;

export const CHART_MAX_DATA_POINTS = 20;

export const OIL_RIGS: OilRig[] = [
    // --- REAL GULF OF MEXICO DATA (from 3060.pdf) ---
    { lat: 29.54178092, lon: -88.9897115, name: "GOM BS 25 A (02532)" },
    { lat: 29.4777873, lon: -88.9899564, name: "GOM BS 41 B (01267)" },
    { lat: 29.42860338, lon: -89.1307672, name: "GOM BS 53 A (22103)" },
    { lat: 28.601968, lon: -89.4735234, name: "GOM BS 272 B (02540)" },
    { lat: 28.5997672, lon: -89.4674712, name: "GOM BS 274 B (23145)" },
    { lat: 28.56708316, lon: -89.6083115, name: "GOM BS 291 A (02543)" },
    { lat: 28.56613945, lon: -89.605348, name: "GOM BS 291 B (02542)" },
    { lat: 28.5529141, lon: -89.615348, name: "GOM BS 296 B (02545)" },
    { lat: 28.57218321, lon: -89.6195014, name: "GOM BS 291 C (21606)" },
    { lat: 28.52928574, lon: -89.2534907, name: "GOM BS 313 A (00702)" },
    { lat: 28.43582335, lon: -88.7738639, name: "GOM MP 47 A (01201)" },
    { lat: 28.44380652, lon: -88.4680167, name: "GOM MP 61 B (01202)" },
    { lat: 28.44356661, lon: -88.7661986, name: "GOM MP 47 B (25452)" },
    { lat: 28.40501942, lon: -88.7256591, name: "GOM MP 60 A (23821)" },
    { lat: 28.30777222, lon: -88.7737371, name: "GOM MP 70 B (24115)" },
    { lat: 28.17144627, lon: -88.6070263, name: "GOM MP 71 A (23820)" },
    { lat: 28.22042838, lon: -88.5585902, name: "GOM MP 72 C (01211)" },
    { lat: 28.25146583, lon: -89.5530708, name: "GOM MP 101 B (23831)" },
    { lat: 28.25165555, lon: -89.2562477, name: "GOM MP 81 B (21812)" },
    { lat: 28.22072829, lon: -88.8924376, name: "GOM MP 93 A (24458)" },
    
    // --- SIMULATED GLOBAL RIGS (Kept for world map context) ---
    { lat: 56.4952, lon: 4.8856, name: "North Sea Rig 1 (S)" }, { lat: 60.052, lon: 3.5134, name: "North Sea Rig 2 (S)" },
    { lat: 57.6596, lon: 2.2272, name: "North Sea Rig 3 (S)" }, { lat: 61.1613, lon: 0.1764, name: "North Sea Rig 4 (S)" },
    { lat: 58.7471, lon: 1.0567, name: "North Sea Rig 5 (S)" },
    { lat: 27.6534, lon: 49.3734, name: "Persian Gulf Rig 1 (S)" }, { lat: 29.4079, lon: 52.8806, name: "Persian Gulf Rig 2 (S)" },
    { lat: 28.1818, lon: 48.1408, name: "Persian Gulf Rig 3 (S)" },
    { lat: 0.8143, lon: 8.8785, name: "West Africa Rig 1 (S)" }, { lat: 3.693, lon: 12.1856, name: "West Africa Rig 2 (S)" },
    { lat: -21.4169, lon: -38.8351, name: "Brazil Rig 1 (S)" }, { lat: -22.384, lon: -35.2985, name: "Brazil Rig 2 (S)" },
    { lat: 2.3789, lon: 103.1118, name: "SE Asia Rig 1 (S)" }, { lat: 7.7497, lon: 106.8488, name: "SE Asia Rig 2 (S)" },
    { lat: -16.5925, lon: 119.5539, name: "Australia Rig 1 (S)" }, { lat: -17.0674, lon: 117.2023, name: "Australia Rig 2 (S)" },
];
