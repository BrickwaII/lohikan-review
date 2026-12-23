// Rocks & Ropes: the measured layout of the ropes course (T157), used by the stand-in (model/kinds/ropescourse.js) AND by the Blender
// script (assets/ropes-course/ropes.py reads the JSON between the two marks below, so keep it plain JSON).
/* Henry (Dec 23): "it would probably be good to prioritize the use of blender to update the models to be more realistic."
   Where every number comes from (details: assets/ropes-course/refs.md):
   - LiDAR 2019 (raw non-ground returns): each pole shows as a thin column of returns, each platform as a flat patch, the tower's deck (9.25 m)
     and roof (11.8 m), the gear shed's whole roof, the two-level launch platform at the top of the lane.
   - the two real 360s s15 "Outdoor Adventure" and s16 "Rock Climbing" (2013 tour), whose camera spots were solved from those poles
     (s15 at 1501.5,1981.7; s16 at 1487.1,1968.0; poles agree with the LiDAR to 0.2-0.7 m). They show ONE tower from two sides: the
     "sculpted climbing rock" of s16 is the back of the square red-brown panel tower.
   Units: metres. at = camp map (x east, y north); z = height above sea level like the LiDAR; h = height above the ground at that piece;
   compass = degrees clockwise from north. 'ground' and the last number of a bench / edging end = the viewer's terrain there. */
export const ROPES = /*JSON*/{
  "tower": {"at": [1488.3, 1971.8], "ground": 488.7, "front": 63.2, "half": 1.14, "deck": 9.2, "roof": 11.75, "roofHalf": 1.26},
  "poles": {
    "P1": {"at": [1506.5, 1980.0], "ground": 489.45, "top": 502.7, "r": 0.17},
    "P2": {"at": [1499.75, 1978.8], "ground": 488.6, "top": 495.9, "r": 0.17},
    "P3": {"at": [1497.2, 1982.1], "ground": 488.7, "top": 499.7, "r": 0.18},
    "P4": {"at": [1502.35, 1987.7], "ground": 489.6, "top": 502.4, "r": 0.19},
    "P5": {"at": [1506.0, 1989.1], "ground": 489.6, "top": 502.4, "r": 0.18},
    "P6": {"at": [1512.1, 1991.55], "ground": 488.85, "top": 502.4, "r": 0.17},
    "P7": {"at": [1497.85, 1975.3], "ground": 488.5, "top": 500.8, "r": 0.18}
  },
  "platforms": [
    {"pole": "P1", "z": 493.7, "toward": "P7", "l": 0.9, "w": 0.8, "off": 0.45},
    {"pole": "P1", "z": 496.7, "toward": "P7", "l": 0.9, "w": 0.8, "off": 0.45},
    {"pole": "P7", "z": 497.0, "toward": "TOWER", "l": 1.3, "w": 1.1, "off": 0},
    {"pole": "P3", "z": 493.0, "toward": "P4", "l": 0.9, "w": 0.8, "off": 0.45},
    {"pole": "P3", "z": 496.35, "toward": "P4", "l": 0.75, "w": 0.7, "off": 0.5},
    {"pole": "P3", "z": 496.35, "toward": "P7", "l": 0.75, "w": 0.7, "off": 0.5},
    {"pole": "P4", "z": 493.5, "toward": "P3", "l": 0.8, "w": 0.7, "off": 0.45},
    {"pole": "P4", "z": 496.55, "toward": "P5", "l": 1.6, "w": 1.1, "off": 0},
    {"pole": "P5", "z": 496.4, "toward": "P6", "l": 1.4, "w": 1.1, "off": 0.15}
  ],
  "beams": [
    {"pole": "P7", "z": 493.65, "along": "P1", "l": 1.3},
    {"pole": "P3", "z": 494.15, "along": "P4", "l": 1.2},
    {"pole": "P4", "z": 494.0, "along": "P3", "l": 1.2},
    {"pole": "P1", "z": 493.55, "along": "P7", "l": 0.9}
  ],
  "shed": {"at": [1526.0, 1976.5], "ground": 487.86, "ridge": 141, "x0": -4.4, "x1": 3.3, "roof": [[-5.3, 490.42], [-1.0, 491.1], [0.95, 491.8], [2.95, 490.72]], "wall": [-1.0, 2.5], "end": 2.9, "porch": -4.95, "floor": 488.2},
  "launch": {"at": [1414.6, 1953.6], "ground": 494.66, "upper": {"c": [1414.45, 1954.4], "z": 500.7, "l": 2.4, "w": 2.4}, "lower": {"c": [1415.0, 1952.3], "z": 496.15, "l": 2.2, "w": 2.0, "rail": 497.05}, "lane": 69},
  "decks": [{"at": [1462.3, 1972.9], "h": 0.34, "s": 2.4, "turn": 69}, {"at": [1447.3, 1951.5], "h": 0.34, "s": 2.4, "turn": 61}],
  "benches": [[1501.4, 1974.2, 0, 488.28], [1498.5, 1972.2, 315, 488.25], [1495.5, 1969.8, 300, 488.23], [1491.8, 1966.5, 325, 488.18], [1491.6, 1965.0, 340, 488.07], [1486.0, 1966.4, 25, 488.3], [1483.4, 1967.6, 50, 488.37]],
  "edging": [[[1485.0, 1965.6, 488.23], [1482.9, 1968.2, 488.41]], [[1488.6, 1966.0, 488.27], [1490.6, 1967.6, 488.33]], [[1490.6, 1967.6, 488.33], [1492.6, 1971.2, 488.53]], [[1483.6, 1969.6, 488.51], [1484.2, 1973.4, 488.63]]],
  "belay": [1484.3, 1969.4, 488.5]
}/*JSON*/;
