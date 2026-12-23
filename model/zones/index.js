// Every zone's data, gathered for the viewer. To add a zone: create zones/<zone>/extras.js and/or buildings.js and list it here.
import { EXTRAS as DINING_E } from './dining/extras.js';
import { EXTRAS as LOWER_OFFICE_E } from './lower-office/extras.js';
import { EXTRAS as CABINS_E } from './cabins/extras.js';
import { EXTRAS as SPORTS_COURTS_E } from './sports-courts/extras.js';
import { EXTRAS as ENTRANCE_E } from './entrance/extras.js';
import { EXTRAS as EQUESTRIAN_E } from './equestrian/extras.js';
import { EXTRAS as ART_CENTER_E } from './art-center/extras.js';
import { EXTRAS as TENNIS_E } from './tennis/extras.js';
import { EXTRAS as POOL_E } from './pool/extras.js';
import { EXTRAS as ACTIVITIES_E } from './activities/extras.js';
import { EXTRAS as FIELDS_E } from './fields/extras.js';
import { EXTRAS as WATERFRONT_E } from './waterfront/extras.js';
import { EXTRAS as SKI_HILL_E } from './ski-hill/extras.js';
import { EXTRAS as ROADS_E } from './roads/extras.js';   // Henry (Dec 12, T111i): curbs at the Infirmary lot
import { EXTRAS as STAFF_E } from './staff/extras.js';   // T115b (Dec 15): Infirmary front benches (360 s31)
import { EXTRAS as REC_HALL_E } from './rec-hall/extras.js';   // T153 (Dec 23): Blender detail inside the Rec Hall
import { BUILDINGS as DINING_B } from './dining/buildings.js';
import { BUILDINGS as CABINS_B } from './cabins/buildings.js';
import { BUILDINGS as ART_CENTER_B } from './art-center/buildings.js';
import { BUILDINGS as REC_HALL_B } from './rec-hall/buildings.js';
import { BUILDINGS as POOL_B } from './pool/buildings.js';
import { BUILDINGS as STAFF_B } from './staff/buildings.js';   // T115b (Dec 15): the Infirmary, hand-written (was generated)
import { BUILDINGS as _GENERATED_GENERIC_BUILDINGS_B } from './_generated/generic-buildings.js';
import { BUILDINGS as CABINS_CABINS_GENERATED_B } from './cabins/cabins.generated.js';
export const EXTRAS = [...DINING_E, ...LOWER_OFFICE_E, ...CABINS_E, ...SPORTS_COURTS_E, ...ENTRANCE_E, ...EQUESTRIAN_E, ...ART_CENTER_E, ...TENNIS_E, ...POOL_E, ...ACTIVITIES_E, ...FIELDS_E, ...WATERFRONT_E, ...SKI_HILL_E, ...ROADS_E, ...STAFF_E, ...REC_HALL_E];
/* Henry (Dec 10, form Q7, T068): cabin 8 is LiDAR building b041 (the unnamed generic 'Building b041'); tools/gen_cabins.py now builds it as a cabin.
   A generic building whose LiDAR id a generated cabin already uses is dropped here, so it is not built twice until gen_generic.py is re-run
   (its DONE list now has b041 too; its inputs are not on this machine). */
const CABIN_LIDAR = new Set(CABINS_CABINS_GENERATED_B.map(b => b.lidar));
/* T115b (Dec 15, the Infirmary): the same for any generated building whose LiDAR id a hand-written zone building now uses (b039 -> zones/staff). */
const HAND_B = [...DINING_B, ...CABINS_B, ...ART_CENTER_B, ...REC_HALL_B, ...POOL_B, ...STAFF_B];
const HAND_LIDAR = new Set(HAND_B.map(b => b.lidar).filter(Boolean));
export const BUILDINGS = [...HAND_B, ..._GENERATED_GENERIC_BUILDINGS_B.filter(b => !CABIN_LIDAR.has(b.lidar) && !HAND_LIDAR.has(b.lidar)), ...CABINS_CABINS_GENERATED_B];
