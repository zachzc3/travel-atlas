/* Travel Atlas data, built from the trip-planning folders (maps, schedules, notes).
   Edit this file to fix anything wrong: it is the only source of truth for the site.

   status (trip or stop):
     "visited"  confirmed: an itinerary that ran, or a venue on the "Sporting Events Attended" map
     "likely"   from planning notes with real bookings or prices, not confirmed yet
     "planned"  planned but not taken (yet), shown as dashed "ghost" routes
   lvl (stop): "lived" | "stayed" (overnight) | "visited" (day) | "passed" (layover / drive-through)
   d0/d1: ISO dates (first and last day there). null = date not recorded.
   approx: true when dates are reconstructed from notes rather than written down.
   Country names match world-atlas (Natural Earth) so the map can shade them. */

const HOME = { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona" };

/* Where trips start from. Later entries win where dates overlap. A trip can override with from: "<base name>". */
const BASES = [
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2002-01-01", d1: "2020-08-07", note: "Home" },
  { n: "South Bend", lat: 41.6764, lon: -86.252, c: "United States of America", s: "Indiana", d0: "2020-08-08", d1: "2024-05-19", note: "At Notre Dame" },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2021-05-15", d1: "2021-08-14", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2022-05-14", d1: "2022-08-14", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2023-05-06", d1: "2023-08-14", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2024-05-20", d1: "2024-07-31", note: "Home", summer: true },
  { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-01-11", d1: "2023-05-05", note: "Study abroad semester" },
  { n: "Cincinnati", lat: 39.1031, lon: -84.512, c: "United States of America", s: "Ohio", d0: "2024-08-01", d1: null, note: "Living in Cincinnati" }
];

const CONTINENT = {
  "United States of America": "North America", "Canada": "North America", "Mexico": "North America",
  "Dominican Rep.": "North America", "Haiti": "North America", "Jamaica": "North America", "Cayman Is.": "North America",
  "United Kingdom": "Europe", "France": "Europe", "Austria": "Europe", "Germany": "Europe", "Italy": "Europe",
  "Denmark": "Europe", "Sweden": "Europe", "Switzerland": "Europe", "Netherlands": "Europe", "Spain": "Europe",
  "Ireland": "Europe", "Norway": "Europe", "Russia": "Europe", "Poland": "Europe", "Czechia": "Europe",
  "Croatia": "Europe", "Greece": "Europe", "Portugal": "Europe", "Belgium": "Europe", "Hungary": "Europe", "Turkey": "Asia",
  "Vietnam": "Asia", "Japan": "Asia", "South Korea": "Asia", "China": "Asia", "Thailand": "Asia", "Cambodia": "Asia",
  "Singapore": "Asia", "Indonesia": "Asia", "Malaysia": "Asia", "Philippines": "Asia", "Taiwan": "Asia"
};

const US = "United States of America";

/* Who went. Each trip lists its travelers in who: ["me", "mom", ...]; a trip without one is just me.
   Labels are public, so they say Mom and Dad rather than names. Everyone but me starts from Phoenix, and my county log stays mine. */
const PEOPLE = [["me", "Me"], ["sister", "Sister"], ["mom", "Mom"], ["dad", "Dad"]];

const TRIPS = [
  {
    id: "caribbean-cruise-2005", who: ["mom", "dad"], from: "Phoenix", name: "Caribbean Cruise", year: 2005, kind: "trip", status: "visited",
    note: "Round trip from Miami: Haiti, Jamaica, Grand Cayman and Cozumel.",
    stops: [
      { n: "Miami", lat: 25.7617, lon: -80.1918, c: US, s: "Florida", d0: "2005-05-28", d1: "2005-05-28", lvl: "passed", note: "Boarded the ship" },
      { n: "Labadee", lat: 19.7866, lon: -72.2456, c: "Haiti", d0: "2005-05-30", d1: "2005-05-30", lvl: "visited" },
      { n: "Ocho Rios", lat: 18.4074, lon: -77.1031, c: "Jamaica", d0: "2005-05-31", d1: "2005-05-31", lvl: "visited" },
      { n: "George Town", lat: 19.2866, lon: -81.3744, c: "Cayman Is.", d0: "2005-06-01", d1: "2005-06-01", lvl: "visited", note: "Grand Cayman" },
      { n: "Cozumel", lat: 20.5083, lon: -86.9458, c: "Mexico", d0: "2005-06-02", d1: "2005-06-02", lvl: "visited" },
      { n: "Miami", lat: 25.7617, lon: -80.1918, c: US, s: "Florida", d0: "2005-06-04", d1: "2005-06-04", lvl: "passed", note: "End of the cruise" }
    ]
  },
  {
    id: "palm-springs-may-2006", who: ["mom", "dad"], from: "Phoenix", name: "Palm Springs", year: 2006, kind: "trip", status: "visited",
    note: "A weekend in the desert.",
    stops: [
      { n: "Palm Springs", lat: 33.8303, lon: -116.5453, c: US, s: "California", d0: "2006-05-19", d1: "2006-05-20", lvl: "stayed" }
    ]
  },
  {
    id: "ohio-2006", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Ohio", year: 2006, kind: "family", status: "visited", approx: true,
    note: "Family in Ohio, with two days at Cedar Point.",
    stops: [
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2006-06-18", d1: "2006-06-19", lvl: "stayed" },
      { n: "Sandusky", lat: 41.4489, lon: -82.708, c: US, s: "Ohio", d0: "2006-06-20", d1: "2006-06-20", lvl: "visited", note: "Cedar Point" },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2006-06-20", d1: "2006-06-22", lvl: "stayed" },
      { n: "Sandusky", lat: 41.4489, lon: -82.708, c: US, s: "Ohio", d0: "2006-06-23", d1: "2006-06-23", lvl: "visited", note: "Cedar Point" },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2006-06-23", d1: "2006-06-26", lvl: "stayed" }
    ]
  },
  {
    id: "rocky-point-2006", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Rocky Point", year: 2006, kind: "family", status: "visited",
    note: "Fall break on the beach in Puerto Peñasco.",
    stops: [
      { n: "Puerto Peñasco", lat: 31.3266, lon: -113.58, c: "Mexico", d0: "2006-10-08", d1: "2006-10-10", lvl: "stayed", by: "drive" }
    ]
  },
  {
    id: "palm-springs-dec-2006", who: ["mom", "dad"], from: "Phoenix", name: "Palm Springs in December", year: 2006, kind: "trip", status: "visited",
    note: "A winter weekend.",
    stops: [
      { n: "Palm Springs", lat: 33.8303, lon: -116.5453, c: US, s: "California", d0: "2006-12-01", d1: "2006-12-02", lvl: "stayed" }
    ]
  },
  {
    id: "san-diego-2007", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "San Diego", year: 2007, kind: "family", status: "visited", backBy: "drive",
    note: "Legoland, the beach, SeaWorld and the zoo.",
    stops: [
      { n: "San Diego", lat: 32.7157, lon: -117.1611, c: US, s: "California", d0: "2007-03-11", d1: "2007-03-11", lvl: "stayed", by: "drive" },
      { n: "Carlsbad", lat: 33.1581, lon: -117.3506, c: US, s: "California", d0: "2007-03-12", d1: "2007-03-12", lvl: "visited", note: "Legoland" },
      { n: "San Diego", lat: 32.7157, lon: -117.1611, c: US, s: "California", d0: "2007-03-12", d1: "2007-03-14", lvl: "stayed" },
      { n: "San Diego", lat: 32.7157, lon: -117.1611, c: US, s: "California", d0: "2007-03-15", d1: "2007-03-15", lvl: "visited" }
    ]
  },
  {
    id: "disneyland-cruise-2007", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Disneyland & Baja Cruise", year: 2007, kind: "family", status: "visited", backBy: "drive",
    note: "The Cabazon dinosaurs, two days at Disneyland, then a cruise from Long Beach to Catalina Island and Ensenada.",
    stops: [
      { n: "Cabazon", lat: 33.9175, lon: -116.7872, c: US, s: "California", d0: "2007-10-05", d1: "2007-10-05", lvl: "visited", by: "drive", note: "The roadside dinosaurs" },
      { n: "Anaheim", lat: 33.8366, lon: -117.9143, c: US, s: "California", d0: "2007-10-05", d1: "2007-10-07", lvl: "stayed", by: "drive", note: "Disneyland" },
      { n: "Long Beach", lat: 33.7701, lon: -118.1937, c: US, s: "California", d0: "2007-10-08", d1: "2007-10-08", lvl: "passed", by: "drive", note: "Boarded the ship" },
      { n: "Avalon", lat: 33.3428, lon: -118.3282, c: US, s: "California", d0: "2007-10-09", d1: "2007-10-09", lvl: "visited", note: "Catalina Island" },
      { n: "Ensenada", lat: 31.8667, lon: -116.5964, c: "Mexico", d0: "2007-10-10", d1: "2007-10-10", lvl: "visited" },
      { n: "Long Beach", lat: 33.7701, lon: -118.1937, c: US, s: "California", d0: "2007-10-12", d1: "2007-10-12", lvl: "passed", note: "End of the cruise" }
    ]
  },
  {
    id: "rocky-point-2008", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Rocky Point", year: 2008, kind: "family", status: "visited",
    note: "A week in Puerto Peñasco.",
    stops: [
      { n: "Puerto Peñasco", lat: 31.3266, lon: -113.58, c: "Mexico", d0: "2008-10-04", d1: "2008-10-10", lvl: "stayed", by: "drive" }
    ]
  },
  {
    id: "disney-world-2009", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Disney World", year: 2009, kind: "family", status: "visited",
    note: "A week of parks in Orlando, with Halloween at the Magic Kingdom.",
    stops: [
      { n: "Orlando", lat: 28.3852, lon: -81.5639, c: US, s: "Florida", d0: "2009-10-07", d1: "2009-10-14", lvl: "stayed", note: "Walt Disney World" }
    ]
  },
  {
    id: "washington-dc-2011", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Washington, DC", year: 2011, kind: "family", status: "visited",
    note: "A week of monuments and museums, Arlington National Cemetery, and the National Mall on St. Patrick's Day.",
    stops: [
      { n: "Washington", lat: 38.9072, lon: -77.0369, c: US, s: "District of Columbia", d0: "2011-03-11", d1: "2011-03-11", lvl: "stayed" },
      { n: "Arlington", lat: 38.8783, lon: -77.0687, c: US, s: "Virginia", d0: "2011-03-12", d1: "2011-03-12", lvl: "visited", note: "Arlington National Cemetery" },
      { n: "Washington", lat: 38.9072, lon: -77.0369, c: US, s: "District of Columbia", d0: "2011-03-12", d1: "2011-03-17", lvl: "stayed" }
    ]
  },
  {
    id: "vegas-beach-house-2011", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Las Vegas & a Beach House", year: 2011, kind: "family", status: "visited", approx: true, backBy: "drive",
    note: "The Hoover Dam and the Strip, then a beach house in Southern California and a day in Los Angeles.",
    stops: [
      { n: "Hoover Dam", lat: 36.0161, lon: -114.7377, c: US, s: "Nevada", d0: "2011-07-04", d1: "2011-07-04", lvl: "visited", by: "drive" },
      { n: "Las Vegas", lat: 36.1699, lon: -115.1398, c: US, s: "Nevada", d0: "2011-07-04", d1: "2011-07-07", lvl: "stayed", by: "drive" },
      { n: "Los Angeles", lat: 34.0522, lon: -118.2437, c: US, s: "California", d0: "2011-07-08", d1: "2011-07-10", lvl: "stayed", by: "drive", note: "Beach house; the exact town isn't recorded" }
    ]
  },
  {
    id: "baja-cruise-2011", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Cabo & La Paz Cruise", year: 2011, kind: "family", status: "visited", approx: true, backBy: "drive",
    note: "Around the tip of Baja from Long Beach.",
    stops: [
      { n: "Long Beach", lat: 33.7701, lon: -118.1937, c: US, s: "California", d0: "2011-10-09", d1: "2011-10-09", lvl: "passed", by: "drive", note: "Boarded the ship" },
      { n: "Cabo San Lucas", lat: 22.8905, lon: -109.9167, c: "Mexico", d0: "2011-10-10", d1: "2011-10-10", lvl: "visited" },
      { n: "Cabo San Lucas", lat: 22.8905, lon: -109.9167, c: "Mexico", d0: "2011-10-11", d1: "2011-10-11", lvl: "visited" },
      { n: "La Paz", lat: 24.1426, lon: -110.3128, c: "Mexico", d0: "2011-10-12", d1: "2011-10-12", lvl: "visited", st: "likely" }
    ]
  },
  {
    id: "maui-2012", who: ["mom", "dad"], from: "Phoenix", name: "Maui", year: 2012, kind: "trip", status: "visited",
    note: "A long weekend on the island.",
    stops: [
      { n: "Maui", lat: 20.8783, lon: -156.6825, c: US, s: "Hawaii", d0: "2012-06-14", d1: "2012-06-17", lvl: "stayed" }
    ]
  },
  {
    id: "pacific-northwest-2012", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Seattle, Victoria & Vancouver", year: 2012, kind: "family", status: "visited", approx: true,
    note: "The Kitsap Peninsula and Seattle, the ferry to Victoria and Butchart Gardens, then bikes and the aquarium in Vancouver's Stanley Park.",
    stops: [
      { n: "Bainbridge Island", lat: 47.6262, lon: -122.5212, c: US, s: "Washington", d0: "2012-06-21", d1: "2012-06-21", lvl: "stayed" },
      { n: "Seattle", lat: 47.6062, lon: -122.3321, c: US, s: "Washington", d0: "2012-06-22", d1: "2012-06-22", lvl: "visited" },
      { n: "Bainbridge Island", lat: 47.6262, lon: -122.5212, c: US, s: "Washington", d0: "2012-06-22", d1: "2012-06-22", lvl: "stayed" },
      { n: "Seattle", lat: 47.6062, lon: -122.3321, c: US, s: "Washington", d0: "2012-06-23", d1: "2012-06-23", lvl: "visited", note: "Space Needle and the music museum" },
      { n: "Bainbridge Island", lat: 47.6262, lon: -122.5212, c: US, s: "Washington", d0: "2012-06-23", d1: "2012-06-23", lvl: "stayed" },
      { n: "Victoria", lat: 48.4284, lon: -123.3656, c: "Canada", d0: "2012-06-24", d1: "2012-06-25", lvl: "stayed" },
      { n: "Butchart Gardens", lat: 48.5636, lon: -123.4707, c: "Canada", d0: "2012-06-26", d1: "2012-06-26", lvl: "visited" },
      { n: "Vancouver", lat: 49.2827, lon: -123.1207, c: "Canada", d0: "2012-06-26", d1: "2012-06-28", lvl: "stayed" },
      { n: "Seattle", lat: 47.6062, lon: -122.3321, c: US, s: "Washington", d0: "2012-06-29", d1: "2012-06-29", lvl: "visited" }
    ]
  },
  {
    id: "las-vegas-2012", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Las Vegas Marathon Weekend", year: 2012, kind: "family", status: "visited", backBy: "drive",
    note: "Race weekend, Fremont Street and ice skating on the Strip.",
    stops: [
      { n: "Las Vegas", lat: 36.1699, lon: -115.1398, c: US, s: "Nevada", d0: "2012-11-30", d1: "2012-12-02", lvl: "stayed", by: "drive" }
    ]
  },
  {
    id: "dominican-republic-2013", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Dominican Republic", year: 2013, kind: "family", status: "visited",
    note: "A beach week in Puerto Plata with friends: Ocean World, horseback riding and the cable car.",
    stops: [
      { n: "Puerto Plata", lat: 19.7934, lon: -70.6884, c: "Dominican Rep.", d0: "2013-03-08", d1: "2013-03-14", lvl: "stayed" }
    ]
  },
  {
    id: "california-2013", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Los Angeles & San Francisco", year: 2013, kind: "family", status: "visited", approx: true, backBy: "drive",
    note: "Universal Studios and Hollywood, up the coast to Stanford, then San Francisco, Alcatraz, the redwoods and Berkeley.",
    stops: [
      { n: "Los Angeles", lat: 34.1381, lon: -118.3534, c: US, s: "California", d0: "2013-07-14", d1: "2013-07-16", lvl: "stayed", by: "drive", note: "Universal Studios" },
      { n: "Stanford", lat: 37.4275, lon: -122.1697, c: US, s: "California", d0: "2013-07-17", d1: "2013-07-17", lvl: "visited", by: "drive" },
      { n: "San Francisco", lat: 37.7749, lon: -122.4194, c: US, s: "California", d0: "2013-07-17", d1: "2013-07-18", lvl: "stayed", by: "drive" },
      { n: "Muir Woods", lat: 37.8912, lon: -122.5715, c: US, s: "California", d0: "2013-07-19", d1: "2013-07-19", lvl: "visited", by: "drive" },
      { n: "San Francisco", lat: 37.7749, lon: -122.4194, c: US, s: "California", d0: "2013-07-19", d1: "2013-07-19", lvl: "stayed", by: "drive" },
      { n: "Berkeley", lat: 37.8715, lon: -122.273, c: US, s: "California", d0: "2013-07-20", d1: "2013-07-20", lvl: "visited", by: "drive" }
    ]
  },
  {
    id: "notre-dame-asu-2013", who: ["dad"], from: "Phoenix", name: "Notre Dame vs Arizona State", year: 2013, kind: "football", status: "visited", approx: true,
    note: "Shamrock Series game at AT&T Stadium, and a night at the races at Lone Star Park.",
    stops: [
      { n: "Fort Worth", lat: 32.7555, lon: -97.3308, c: US, s: "Texas", d0: "2013-10-04", d1: "2013-10-04", lvl: "stayed" },
      { n: "Arlington", lat: 32.7357, lon: -97.1081, c: US, s: "Texas", d0: "2013-10-05", d1: "2013-10-05", lvl: "visited", note: "The game" },
      { n: "Fort Worth", lat: 32.7555, lon: -97.3308, c: US, s: "Texas", d0: "2013-10-05", d1: "2013-10-05", lvl: "stayed" }
    ]
  },
  {
    id: "japan-2014", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Japan", year: 2014, kind: "family", status: "visited", approx: true,
    note: "Tokyo, Mount Fuji from Lake Kawaguchi, a bullet train to the mountains, and a night in the hot spring town of Kusatsu.",
    stops: [
      { n: "Tokyo", lat: 35.6762, lon: 139.6503, c: "Japan", d0: "2014-03-08", d1: "2014-03-10", lvl: "stayed" },
      { n: "Lake Kawaguchi", lat: 35.5171, lon: 138.7518, c: "Japan", d0: "2014-03-11", d1: "2014-03-11", lvl: "visited", note: "Mount Fuji" },
      { n: "Tokyo", lat: 35.6762, lon: 139.6503, c: "Japan", d0: "2014-03-11", d1: "2014-03-13", lvl: "stayed" },
      { n: "Kusatsu", lat: 36.6207, lon: 138.596, c: "Japan", d0: "2014-03-14", d1: "2014-03-14", lvl: "stayed", note: "Hot springs and snow" },
      { n: "Tokyo", lat: 35.6762, lon: 139.6503, c: "Japan", d0: "2014-03-16", d1: "2014-03-17", lvl: "stayed" }
    ]
  },
  {
    id: "road-trip-2015", backBy: "drive", backP: [[-107.73,37.88],[-107.67,37.77],[-107.78,37.66],[-107.82,37.56],[-107.81,37.46],[-107.85,37.36],[-107.89,37.27],[-108.0,37.27],[-108.16,37.32],[-108.33,37.34],[-108.44,37.35],[-108.58,37.35],[-108.68,37.21],[-108.73,37.1],[-108.87,37.05],[-109.01,37.01],[-109.1,36.92],[-109.22,36.93],[-109.38,36.96],[-109.59,36.93],[-109.72,36.95],[-109.81,36.89],[-109.89,36.81],[-110.02,36.77],[-110.12,36.73],[-110.25,36.71],[-110.37,36.69],[-110.47,36.62],[-110.67,36.47],[-110.83,36.41],[-110.91,36.35],[-111.02,36.28],[-111.07,36.19],[-111.23,36.11],[-111.36,36.1],[-111.4,35.9],[-111.45,35.78],[-111.5,35.69],[-111.54,35.53],[-111.56,35.44],[-111.53,35.33],[-111.58,35.22],[-111.68,35.14],[-111.69,35.04],[-111.66,34.94],[-111.6,34.85],[-111.67,34.76],[-111.75,34.69],[-111.91,34.56],[-112.02,34.48],[-112.11,34.37],[-112.11,34.27],[-112.15,34.13],[-112.15,34.02],[-112.14,33.93],[-112.14,33.82],[-112.11,33.67],[-112.1,33.57],[-112.1,33.46]], who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Summer Road Trip", year: 2015, kind: "family", status: "visited", approx: true,
    note: "Five weeks around the country by car: Route 66 to St. Louis and Chicago, South Bend and Ohio, down through Nashville to the Gulf Coast, across Texas, and home through the San Juan Mountains.",
    stops: [
      { n: "Albuquerque", lat: 35.0844, lon: -106.6504, c: US, s: "New Mexico", d0: "2015-06-07", d1: "2015-06-07", lvl: "visited", by: "drive", p: [[-112.1,33.46],[-112.1,33.57],[-112.11,33.67],[-112.14,33.81],[-112.14,33.93],[-112.15,34.02],[-112.15,34.13],[-112.11,34.23],[-112.12,34.32],[-112.08,34.41],[-111.98,34.53],[-111.82,34.65],[-111.67,34.76],[-111.6,34.85],[-111.66,34.94],[-111.69,35.04],[-111.68,35.14],[-111.58,35.22],[-111.42,35.2],[-111.3,35.16],[-111.16,35.12],[-110.82,35.07],[-110.7,35.05],[-110.53,34.98],[-110.3,34.95],[-110.16,34.91],[-110.08,34.97],[-109.88,35.0],[-109.78,35.06],[-109.68,35.09],[-109.52,35.14],[-109.4,35.2],[-109.28,35.27],[-109.17,35.29],[-109.06,35.34],[-108.96,35.45],[-108.79,35.52],[-108.61,35.53],[-108.48,35.49],[-108.37,35.44],[-108.22,35.4],[-108.1,35.38],[-108.0,35.34],[-107.89,35.15],[-107.8,35.09],[-107.69,35.06],[-107.53,35.08],[-107.41,35.02],[-107.18,35.0],[-107.05,35.01],[-106.76,35.07]] },
      { n: "Amarillo", lat: 35.1992, lon: -101.845, c: US, s: "Texas", d0: "2015-06-07", d1: "2015-06-07", lvl: "stayed", by: "drive", p: [[-106.63,35.11],[-106.5,35.07],[-106.38,35.08],[-106.16,35.05],[-106.04,35.01],[-105.71,35.0],[-105.55,35.0],[-105.35,35.0],[-104.99,34.98],[-104.78,34.97],[-104.67,34.94],[-104.49,35.01],[-104.34,35.05],[-104.23,35.07],[-104.0,35.11],[-103.86,35.11],[-103.72,35.15],[-103.5,35.18],[-103.33,35.11],[-103.09,35.18],[-102.97,35.19],[-102.73,35.27],[-102.53,35.26],[-102.42,35.23],[-102.29,35.22],[-102.14,35.2],[-101.94,35.19]] },
      { n: "Oklahoma City", lat: 35.4676, lon: -97.5164, c: US, s: "Oklahoma", d0: "2015-06-08", d1: "2015-06-08", lvl: "stayed", by: "drive", p: [[-101.84,35.19],[-101.7,35.19],[-101.59,35.22],[-101.46,35.22],[-101.16,35.21],[-100.99,35.19],[-100.83,35.18],[-100.72,35.21],[-100.52,35.23],[-100.35,35.22],[-100.0,35.23],[-99.82,35.23],[-99.71,35.25],[-99.61,35.31],[-99.52,35.38],[-99.4,35.39],[-99.28,35.43],[-99.13,35.47],[-98.98,35.5],[-98.77,35.52],[-98.65,35.54],[-98.43,35.53],[-98.28,35.55],[-98.11,35.53],[-98.0,35.53],[-97.81,35.5],[-97.69,35.46],[-97.58,35.46]] },
      { n: "St. Louis", lat: 38.627, lon: -90.1994, c: US, s: "Missouri", d0: "2015-06-09", d1: "2015-06-11", lvl: "stayed", by: "drive", p: [[-97.51,35.48],[-97.43,35.6],[-97.13,35.64],[-97.02,35.69],[-96.71,35.75],[-96.41,35.84],[-96.31,35.91],[-96.19,35.99],[-96.07,36.07],[-95.99,36.15],[-95.86,36.16],[-95.73,36.19],[-95.6,36.3],[-95.47,36.35],[-95.39,36.43],[-95.28,36.51],[-95.2,36.59],[-95.08,36.67],[-94.93,36.73],[-94.85,36.88],[-94.68,36.95],[-94.58,37.0],[-94.48,37.04],[-94.38,37.08],[-93.89,37.07],[-93.68,37.16],[-93.5,37.18],[-93.36,37.24],[-93.24,37.24],[-93.12,37.27],[-92.97,37.3],[-92.9,37.37],[-92.83,37.53],[-92.71,37.6],[-92.58,37.73],[-92.47,37.76],[-92.32,37.78],[-92.17,37.82],[-92.02,37.87],[-91.94,37.94],[-91.81,37.94],[-91.63,38.0],[-91.53,38.04],[-91.34,38.11],[-91.19,38.2],[-91.09,38.3],[-90.97,38.37],[-90.88,38.45],[-90.73,38.49],[-90.62,38.52],[-90.49,38.54],[-90.36,38.55],[-90.2,38.63]] },
      { n: "Collinsville", lat: 38.6611, lon: -90.0363, c: US, s: "Illinois", d0: "2015-06-12", d1: "2015-06-12", lvl: "visited", by: "drive", p: [[-90.2,38.63],[-90.07,38.62]] },
      { n: "Springfield", lat: 39.7817, lon: -89.6501, c: US, s: "Illinois", d0: "2015-06-12", d1: "2015-06-13", lvl: "stayed", by: "drive", p: [[-90.03,38.66],[-89.92,38.72],[-89.89,38.81],[-89.84,38.89],[-89.75,38.97],[-89.75,39.09],[-89.64,39.24],[-89.65,39.68]] },
      { n: "Chicago", lat: 41.8781, lon: -87.6298, c: US, s: "Illinois", d0: "2015-06-14", d1: "2015-06-17", lvl: "stayed", by: "drive", p: [[-89.59,39.8],[-89.59,39.91],[-89.51,40.01],[-89.42,40.11],[-89.32,40.18],[-89.22,40.25],[-89.02,40.44],[-89.03,40.54],[-88.89,40.58],[-88.81,40.65],[-88.74,40.72],[-88.68,40.84],[-88.59,40.95],[-88.44,41.09],[-88.35,41.16],[-88.25,41.25],[-88.19,41.36],[-88.2,41.49],[-88.18,41.58],[-88.11,41.69],[-87.9,41.78],[-87.77,41.8],[-87.64,41.85]] },
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2015-06-18", d1: "2015-06-18", lvl: "visited", by: "drive", p: [[-87.64,41.88],[-87.64,41.79],[-87.55,41.69],[-87.48,41.61],[-87.32,41.58],[-87.19,41.57],[-86.9,41.58],[-86.79,41.63],[-86.67,41.68],[-86.34,41.67]] },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2015-06-18", d1: "2015-06-22", lvl: "stayed", by: "drive", p: [[-86.22,41.72],[-85.99,41.73],[-85.83,41.74],[-85.59,41.75],[-85.44,41.75],[-85.28,41.74],[-85.02,41.74],[-84.86,41.66],[-84.72,41.63],[-84.59,41.62],[-84.42,41.61],[-84.12,41.59],[-83.82,41.61],[-83.66,41.59],[-83.54,41.62]] },
      { n: "Canton", lat: 40.7989, lon: -81.3784, c: US, s: "Ohio", d0: "2015-06-23", d1: "2015-06-23", lvl: "visited", by: "drive", p: [[-83.49,41.63],[-83.46,41.53],[-83.19,41.42],[-83.09,41.36],[-82.86,41.35],[-82.64,41.32],[-82.36,41.34],[-82.25,41.38],[-82.13,41.39],[-82.0,41.38],[-81.83,41.34],[-81.67,41.29],[-81.51,41.19],[-81.5,41.09],[-81.49,40.99],[-81.42,40.92],[-81.41,40.83]] },
      { n: "Columbus", lat: 39.9612, lon: -82.9988, c: US, s: "Ohio", d0: "2015-06-23", d1: "2015-06-23", lvl: "stayed", by: "drive", p: [[-81.39,40.79],[-81.54,40.76],[-81.65,40.8],[-81.87,40.8],[-82.03,40.8],[-82.35,40.79],[-82.45,40.73],[-82.54,40.67],[-82.6,40.58],[-82.72,40.49],[-82.82,40.43],[-82.91,40.32],[-82.93,40.19],[-82.98,40.11],[-82.98,39.98]] },
      { n: "Louisville", lat: 38.2527, lon: -85.7585, c: US, s: "Kentucky", d0: "2015-06-24", d1: "2015-06-25", lvl: "stayed", by: "drive", p: [[-83.01,39.95],[-83.14,39.82],[-83.44,39.7],[-83.61,39.62],[-83.72,39.56],[-83.84,39.51],[-84.01,39.45],[-84.11,39.41],[-84.23,39.38],[-84.32,39.29],[-84.38,39.2],[-84.47,39.14],[-84.52,39.06],[-84.62,39.02],[-84.62,38.88],[-84.74,38.79],[-84.88,38.72],[-85.04,38.66],[-85.16,38.63],[-85.22,38.54],[-85.33,38.42],[-85.5,38.34],[-85.62,38.29]] },
      { n: "Nashville", lat: 36.1627, lon: -86.7816, c: US, s: "Tennessee", d0: "2015-06-26", d1: "2015-06-26", lvl: "stayed", by: "drive", p: [[-85.75,38.24],[-85.7,38.11],[-85.7,38.0],[-85.69,37.91],[-85.74,37.81],[-85.83,37.71],[-85.87,37.6],[-85.88,37.38],[-85.92,37.25],[-85.98,37.14],[-86.07,37.08],[-86.23,37.04],[-86.37,37.01],[-86.42,36.93],[-86.47,36.8],[-86.54,36.68],[-86.64,36.54],[-86.7,36.45],[-86.7,36.31],[-86.79,36.25],[-86.79,36.16]] },
      { n: "Tuscaloosa", lat: 33.2098, lon: -87.5692, c: US, s: "Alabama", d0: "2015-06-27", d1: "2015-06-27", lvl: "visited", by: "drive", p: [[-86.79,36.16],[-86.78,36.05],[-86.82,35.94],[-86.83,35.83],[-86.88,35.74],[-86.89,35.63],[-86.88,35.41],[-86.89,35.3],[-86.87,35.2],[-86.88,35.1],[-86.89,34.99],[-86.91,34.9],[-86.92,34.79],[-86.92,34.7],[-86.9,34.61],[-86.89,34.51],[-86.89,34.37],[-86.88,34.23],[-86.87,34.11],[-86.86,33.99],[-86.83,33.86],[-86.83,33.77],[-86.83,33.62],[-86.83,33.52],[-86.96,33.45],[-87.01,33.35],[-87.12,33.26],[-87.26,33.19],[-87.41,33.18],[-87.52,33.17]] },
      { n: "Orange Beach", lat: 30.2697, lon: -87.5868, c: US, s: "Alabama", d0: "2015-06-27", d1: "2015-06-30", lvl: "stayed", by: "drive", p: [[-87.57,33.21],[-87.63,33.0],[-87.6,32.7],[-87.84,32.51],[-87.8,32.3],[-87.78,31.91],[-87.89,31.51],[-87.98,31.1],[-88.04,30.7],[-87.9,30.6],[-87.68,30.4],[-87.59,30.27]] },
      { n: "New Orleans", lat: 29.9511, lon: -90.0715, c: US, s: "Louisiana", d0: "2015-07-01", d1: "2015-07-02", lvl: "stayed", by: "drive", p: [[-87.62,30.41],[-87.8,30.41],[-87.89,30.5],[-87.9,30.61],[-88.0,30.68],[-88.11,30.66],[-88.21,30.57],[-88.32,30.51],[-88.43,30.47],[-88.53,30.44],[-88.7,30.43],[-88.9,30.45],[-89.1,30.44],[-89.25,30.41],[-89.52,30.33],[-89.62,30.31],[-89.74,30.31],[-89.86,30.15],[-89.92,30.08],[-90.04,30.0]] },
      { n: "Baton Rouge", lat: 30.4515, lon: -91.1871, c: US, s: "Louisiana", d0: "2015-07-03", d1: "2015-07-03", lvl: "visited", by: "drive", p: [[-90.14,29.98],[-90.28,30.01],[-90.37,30.06],[-90.51,30.11],[-90.7,30.13],[-90.88,30.17],[-90.98,30.24],[-91.03,30.35],[-91.12,30.39]] },
      { n: "College Station", lat: 30.628, lon: -96.3344, c: US, s: "Texas", d0: "2015-07-03", d1: "2015-07-03", lvl: "visited", by: "drive", p: [[-91.21,30.43],[-91.34,30.45],[-91.76,30.33],[-91.88,30.31],[-92.02,30.26],[-92.27,30.25],[-92.37,30.23],[-92.49,30.23],[-92.6,30.25],[-92.99,30.24],[-93.16,30.24],[-93.28,30.24],[-93.43,30.21],[-93.59,30.18],[-93.73,30.12],[-93.91,30.13],[-94.05,30.11],[-94.14,30.07],[-94.26,29.93],[-94.39,29.83],[-94.68,29.83],[-94.85,29.83],[-95.02,29.8],[-95.14,29.77],[-95.28,29.78],[-95.38,29.81],[-95.57,29.88],[-95.69,29.98],[-95.92,30.06],[-96.08,30.1],[-96.26,30.13],[-96.37,30.14],[-96.26,30.13],[-96.14,30.13],[-96.04,30.26],[-96.07,30.4],[-96.29,30.59]] },
      { n: "Austin", lat: 30.2672, lon: -97.7431, c: US, s: "Texas", d0: "2015-07-03", d1: "2015-07-03", lvl: "visited", by: "drive", p: [[-96.43,30.65],[-96.54,30.64],[-96.66,30.57],[-96.56,30.61],[-96.43,30.65],[-96.46,30.75],[-96.54,30.83],[-96.8,30.74],[-96.96,30.68],[-97.01,30.57],[-97.0,30.46],[-96.97,30.34],[-96.93,30.2],[-96.91,30.09],[-96.88,29.97],[-97.0,29.94],[-97.11,29.96],[-97.17,30.04],[-97.28,30.1],[-97.42,30.11],[-97.53,30.18],[-97.63,30.2]] },
      { n: "Santa Fe", lat: 35.687, lon: -105.9378, c: US, s: "New Mexico", d0: "2015-07-04", d1: "2015-07-04", lvl: "stayed", by: "drive", p: [[-97.75,30.22],[-97.81,30.11],[-97.86,30.01],[-97.89,29.91],[-98.06,29.75],[-98.14,29.68],[-98.33,29.57],[-98.4,29.49],[-98.5,29.43],[-98.56,29.52],[-98.61,29.62],[-98.67,29.72],[-98.75,29.79],[-98.81,29.88],[-98.91,29.99],[-99.05,30.07],[-99.17,30.1],[-99.28,30.18],[-99.39,30.21],[-99.52,30.29],[-99.61,30.39],[-99.73,30.49],[-99.79,30.59],[-99.77,30.71],[-99.76,30.88],[-99.8,31.0],[-99.83,31.16],[-99.84,31.26],[-99.92,31.5],[-99.92,31.67],[-99.93,31.81],[-99.96,31.91],[-99.95,32.03],[-99.89,32.11],[-99.81,32.17],[-99.76,32.31],[-99.77,32.48],[-100.12,32.49],[-100.28,32.49],[-100.38,32.46],[-100.5,32.45],[-100.64,32.5],[-100.75,32.62],[-100.86,32.69],[-100.94,32.77],[-101.01,32.86],[-101.1,32.98],[-101.28,33.12],[-101.38,33.19],[-101.55,33.36],[-101.64,33.42],[-101.78,33.52],[-101.84,33.63],[-101.85,33.98],[-101.83,34.08],[-101.75,34.19],[-101.75,34.34],[-101.77,34.43],[-101.78,34.53],[-101.82,34.64],[-101.89,34.82],[-101.93,34.98],[-101.94,35.08],[-101.87,35.17],[-102.1,35.19],[-102.29,35.22],[-102.4,35.24],[-102.53,35.26],[-102.64,35.28],[-102.97,35.19],[-103.09,35.18],[-103.23,35.13],[-103.46,35.15],[-103.67,35.17],[-103.8,35.15],[-103.95,35.12],[-104.16,35.06],[-104.29,35.06],[-104.45,35.01],[-104.64,34.94],[-104.75,34.97],[-104.99,34.98],[-105.35,35.0],[-105.51,35.01],[-105.66,35.01],[-105.72,35.12],[-105.8,35.23],[-105.83,35.33],[-105.88,35.44],[-105.88,35.56],[-105.94,35.69]] },
      { n: "Ouray", lat: 38.0228, lon: -107.6714, c: US, s: "Colorado", d0: "2015-07-05", d1: "2015-07-07", lvl: "stayed", by: "drive", p: [[-105.95,35.64],[-106.06,35.59],[-106.16,35.53],[-106.27,35.49],[-106.38,35.43],[-106.48,35.36],[-106.56,35.27],[-106.59,35.17],[-106.56,35.27],[-106.63,35.37],[-106.7,35.48],[-106.79,35.54],[-106.89,35.59],[-106.93,35.7],[-106.97,35.82],[-106.99,35.92],[-106.97,36.01],[-107.12,36.07],[-107.2,36.13],[-107.34,36.18],[-107.45,36.2],[-107.59,36.23],[-107.71,36.24],[-107.78,36.32],[-107.85,36.4],[-107.97,36.55],[-108.0,36.65],[-107.98,36.77],[-107.95,36.86],[-107.88,36.94],[-107.88,37.08],[-107.85,37.19],[-107.88,37.28],[-107.84,37.41],[-107.82,37.56],[-107.81,37.65],[-107.75,37.73],[-107.67,37.81],[-107.71,37.91],[-107.65,37.99]] },
      { n: "Telluride", lat: 37.9375, lon: -107.8123, c: US, s: "Colorado", d0: "2015-07-08", d1: "2015-07-09", lvl: "stayed", by: "drive", p: [[-107.65,37.99]] }
    ]
  },
  {
    id: "notre-dame-texas-2015", who: ["me", "dad"], from: "Phoenix", name: "Notre Dame vs Texas", year: 2015, kind: "football", status: "visited",
    note: "Season opener under the lights at Notre Dame Stadium.",
    stops: [
      { n: "Chicago", lat: 41.9802, lon: -87.909, c: US, s: "Illinois", d0: "2015-09-03", d1: "2015-09-03", lvl: "passed", note: "O'Hare" },
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2015-09-03", d1: "2015-09-05", lvl: "stayed", by: "drive" }
    ]
  },
  {
    id: "southeast-asia-2016", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Thailand, Malaysia & Singapore", year: 2016, kind: "family", status: "visited",
    note: "Three weeks: Bangkok and Chiang Mai, Kuala Lumpur, Singapore, then the Phi Phi islands and Krabi before going back through Bangkok.",
    stops: [
      { n: "Bangkok", lat: 13.7563, lon: 100.5018, c: "Thailand", d0: "2016-06-01", d1: "2016-06-03", lvl: "stayed" },
      { n: "Chiang Mai", lat: 18.7883, lon: 98.9853, c: "Thailand", d0: "2016-06-04", d1: "2016-06-07", lvl: "stayed" },
      { n: "Kuala Lumpur", lat: 3.139, lon: 101.6869, c: "Malaysia", d0: "2016-06-08", d1: "2016-06-09", lvl: "stayed" },
      { n: "Singapore", lat: 1.3521, lon: 103.8198, c: "Singapore", d0: "2016-06-10", d1: "2016-06-12", lvl: "stayed" },
      { n: "Ko Phi Phi", lat: 7.7407, lon: 98.7784, c: "Thailand", d0: "2016-06-13", d1: "2016-06-16", lvl: "stayed" },
      { n: "Krabi", lat: 8.0323, lon: 98.8225, c: "Thailand", d0: "2016-06-17", d1: "2016-06-18", lvl: "stayed", note: "Ao Nang" },
      { n: "Bangkok", lat: 13.7563, lon: 100.5018, c: "Thailand", d0: "2016-06-19", d1: "2016-06-22", lvl: "stayed" }
    ]
  },
  {
    id: "east-coast-2017", who: ["me", "sister", "mom", "dad"], name: "East Coast & New England", year: 2017, kind: "family", status: "visited", approx: true,
    note: "Philadelphia for the Fourth of July, a week in New York, the Freedom Trail in Boston, then a road trip up the coast to Maine and the White Mountains. Ballgames at Citizens Bank Park, Yankee Stadium and Fenway.",
    stops: [
      { n: "Philadelphia", lat: 39.9526, lon: -75.1652, c: US, s: "Pennsylvania", d0: "2017-07-02", d1: "2017-07-05", lvl: "stayed", note: "Independence Hall, Reading Terminal Market, the July 4 parade" },
      { n: "New York City", lat: 40.7128, lon: -74.006, c: US, s: "New York", d0: "2017-07-06", d1: "2017-07-12", lvl: "stayed", note: "Took the train up from 30th Street. 9/11 Memorial, Ellis Island, the High Line" },
      { n: "Boston", lat: 42.3601, lon: -71.0589, c: US, s: "Massachusetts", d0: "2017-07-13", d1: "2017-07-16", lvl: "stayed", note: "Freedom Trail, JFK Library, Fenway Park" },
      { n: "Salem", lat: 42.5195, lon: -70.8967, c: US, s: "Massachusetts", d0: "2017-07-17", d1: "2017-07-17", lvl: "visited", note: "Chestnut Street and the Witch Trials Memorial" },
      { n: "Portsmouth", lat: 43.0718, lon: -70.7626, c: US, s: "New Hampshire", d0: "2017-07-17", d1: "2017-07-17", lvl: "visited", note: "Lunch, Market Square" },
      { n: "Portland", lat: 43.6591, lon: -70.2568, c: US, s: "Maine", d0: "2017-07-17", d1: "2017-07-17", lvl: "stayed", note: "Old Orchard Beach" },
      { n: "White Mountains", lat: 44.0537, lon: -71.1284, c: US, s: "New Hampshire", d0: "2017-07-18", d1: "2017-07-18", lvl: "stayed", note: "North Conway" },
      { n: "Franconia Notch", lat: 44.142, lon: -71.6815, c: US, s: "New Hampshire", d0: "2017-07-19", d1: "2017-07-19", lvl: "visited" },
      { n: "New Haven", lat: 41.3083, lon: -72.9279, c: US, s: "Connecticut", d0: "2017-07-20", d1: "2017-07-20", lvl: "visited" },
      { n: "Providence", lat: 41.824, lon: -71.4128, c: US, s: "Rhode Island", d0: "2017-07-20", d1: "2017-07-20", lvl: "stayed" },
      { n: "Plymouth", lat: 41.9584, lon: -70.6673, c: US, s: "Massachusetts", d0: "2017-07-21", d1: "2017-07-22", lvl: "stayed" },
      { n: "Boston", lat: 42.3601, lon: -71.0589, c: US, s: "Massachusetts", d0: "2017-07-23", d1: "2017-07-23", lvl: "passed", note: "Flew home from Logan" }
    ]
  },
  {
    id: "rocky-point-2017", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Rocky Point", year: 2017, kind: "family", status: "visited",
    note: "Fall break on the beach in Puerto Peñasco.",
    stops: [
      { n: "Puerto Peñasco", lat: 31.3266, lon: -113.58, c: "Mexico", d0: "2017-10-08", d1: "2017-10-12", lvl: "stayed" }
    ]
  },
  {
    id: "rocky-point-2018", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Rocky Point", year: 2018, kind: "family", status: "visited", backBy: "drive",
    note: "Spring break in Puerto Peñasco.",
    stops: [
      { n: "Puerto Peñasco", lat: 31.3266, lon: -113.58, c: "Mexico", d0: "2018-03-14", d1: "2018-03-15", lvl: "stayed", by: "drive" }
    ]
  },
  {
    id: "seattle-2018", who: ["mom", "dad"], from: "Phoenix", name: "Seattle & Kitsap", year: 2018, kind: "family", status: "visited", approx: true,
    note: "Bremerton and the Kitsap Peninsula, with a day in Seattle.",
    stops: [
      { n: "Bremerton", lat: 47.5673, lon: -122.6326, c: US, s: "Washington", d0: "2018-06-06", d1: "2018-06-06", lvl: "stayed" },
      { n: "Seattle", lat: 47.6062, lon: -122.3321, c: US, s: "Washington", d0: "2018-06-07", d1: "2018-06-07", lvl: "visited" },
      { n: "Bremerton", lat: 47.5673, lon: -122.6326, c: US, s: "Washington", d0: "2018-06-07", d1: "2018-06-09", lvl: "stayed" }
    ]
  },
  {
    id: "family-europe-2018", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Europe with Family", year: 2018, kind: "family", status: "visited",
    note: "A day in New York, then Paris, a day queueing at Wimbledon, the Swiss Alps, the Croatian coast, Rome and Barcelona.",
    stops: [
      { n: "New York City", lat: 40.7128, lon: -74.006, c: US, s: "New York", d0: "2018-06-30", d1: "2018-06-30", lvl: "visited", note: "Day layover on the way out" },
      { n: "Paris", lat: 48.8566, lon: 2.3522, c: "France", d0: "2018-07-01", d1: "2018-07-03", lvl: "stayed", note: "Sainte-Chapelle, the Eiffel Tower, Sacré-Cœur, the Catacombs" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2018-07-03", d1: "2018-07-06", lvl: "stayed", note: "Wimbledon, No. 2 Court" },
      { n: "Interlaken", lat: 46.6863, lon: 7.8632, c: "Switzerland", d0: "2018-07-07", d1: "2018-07-09", lvl: "stayed" },
      { n: "Lucerne", lat: 47.0502, lon: 8.3093, c: "Switzerland", d0: "2018-07-10", d1: "2018-07-10", lvl: "passed" },
      { n: "Zurich", lat: 47.3769, lon: 8.5417, c: "Switzerland", d0: "2018-07-10", d1: "2018-07-10", lvl: "stayed" },
      { n: "Split", lat: 43.5081, lon: 16.4402, c: "Croatia", d0: "2018-07-11", d1: "2018-07-13", lvl: "stayed" },
      { n: "Klis", lat: 43.56, lon: 16.523, c: "Croatia", d0: "2018-07-14", d1: "2018-07-14", lvl: "visited" },
      { n: "Trogir", lat: 43.517, lon: 16.2515, c: "Croatia", d0: "2018-07-14", d1: "2018-07-14", lvl: "visited" },
      { n: "Split", lat: 43.5081, lon: 16.4402, c: "Croatia", d0: "2018-07-14", d1: "2018-07-14", lvl: "stayed" },
      { n: "Rome", lat: 41.9028, lon: 12.4964, c: "Italy", d0: "2018-07-15", d1: "2018-07-17", lvl: "stayed" },
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2018-07-18", d1: "2018-07-23", lvl: "stayed" }
    ]
  },
  {
    id: "colorado-2019", backBy: "drive", backP: [[-105.04,39.72],[-105.17,39.72],[-105.33,39.7],[-105.44,39.75],[-105.6,39.77],[-105.7,39.71],[-105.84,39.7],[-106.07,39.63],[-106.15,39.51],[-106.25,39.58],[-106.36,39.65],[-106.52,39.63],[-106.64,39.66],[-106.76,39.69],[-106.98,39.65],[-107.24,39.57],[-107.38,39.57],[-107.5,39.57],[-107.7,39.53],[-107.86,39.52],[-107.98,39.48],[-108.08,39.42],[-108.19,39.36],[-108.26,39.25],[-108.3,39.16],[-108.51,39.11],[-108.44,38.98],[-108.36,38.9],[-108.29,38.81],[-108.19,38.76],[-108.06,38.76],[-108.0,38.68],[-107.96,38.58],[-107.87,38.48],[-107.83,38.38],[-107.76,38.26],[-107.75,38.15],[-107.69,38.07],[-107.73,37.88],[-107.67,37.77],[-107.78,37.66],[-107.82,37.56],[-107.81,37.46],[-107.85,37.36],[-107.89,37.27],[-108.0,37.27],[-108.16,37.32],[-108.33,37.34],[-108.44,37.35],[-108.58,37.35],[-108.68,37.21],[-108.73,37.1],[-108.87,37.05],[-109.01,37.01],[-109.1,36.92],[-109.22,36.93],[-109.38,36.96],[-109.59,36.93],[-109.72,36.95],[-109.81,36.89],[-109.89,36.81],[-110.02,36.77],[-110.12,36.73],[-110.25,36.71],[-110.37,36.69],[-110.47,36.62],[-110.67,36.47],[-110.83,36.41],[-110.91,36.35],[-111.02,36.28],[-111.07,36.19],[-111.23,36.11],[-111.36,36.1],[-111.4,35.9],[-111.45,35.78],[-111.5,35.69],[-111.54,35.53],[-111.56,35.44],[-111.53,35.33],[-111.58,35.22],[-111.68,35.14],[-111.69,35.04],[-111.66,34.94],[-111.6,34.85],[-111.67,34.76],[-111.75,34.69],[-111.91,34.56],[-112.02,34.48],[-112.11,34.37],[-112.11,34.27],[-112.15,34.13],[-112.15,34.02],[-112.14,33.93],[-112.14,33.82],[-112.11,33.67],[-112.1,33.57],[-112.1,33.46]], who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Colorado Springs & Denver", year: 2019, kind: "family", status: "visited", approx: true,
    note: "Drove up to Colorado Springs and the Air Force Academy, then Denver.",
    stops: [
      { n: "Colorado Springs", lat: 38.8339, lon: -104.8214, c: US, s: "Colorado", d0: "2019-06-10", d1: "2019-06-14", lvl: "stayed", by: "drive", p: [[-112.1,33.46],[-112.1,33.57],[-112.11,33.67],[-112.14,33.81],[-112.14,33.93],[-112.15,34.02],[-112.15,34.13],[-112.11,34.23],[-112.12,34.32],[-112.08,34.41],[-111.98,34.53],[-111.82,34.65],[-111.67,34.76],[-111.6,34.85],[-111.66,34.94],[-111.69,35.04],[-111.68,35.14],[-111.58,35.22],[-111.53,35.33],[-111.56,35.44],[-111.54,35.53],[-111.52,35.65],[-111.45,35.78],[-111.4,35.9],[-111.39,36.02],[-111.3,36.1],[-111.08,36.17],[-111.02,36.28],[-110.91,36.35],[-110.83,36.41],[-110.67,36.47],[-110.48,36.57],[-110.42,36.66],[-110.25,36.71],[-110.12,36.73],[-110.02,36.77],[-109.89,36.81],[-109.81,36.89],[-109.72,36.95],[-109.61,36.93],[-109.44,36.98],[-109.3,36.96],[-109.14,36.92],[-109.04,36.99],[-108.87,37.05],[-108.73,37.1],[-108.68,37.21],[-108.6,37.33],[-108.44,37.35],[-108.33,37.34],[-108.16,37.32],[-108.03,37.29],[-107.9,37.27],[-107.85,37.36],[-107.81,37.46],[-107.82,37.56],[-107.81,37.65],[-107.75,37.73],[-107.67,37.81],[-107.65,37.99],[-107.75,38.15],[-107.76,38.26],[-107.8,38.35],[-107.86,38.43],[-107.94,38.54],[-108.0,38.68],[-108.06,38.76],[-108.19,38.76],[-108.29,38.81],[-108.36,38.9],[-108.44,38.98],[-108.55,39.07],[-108.33,39.12],[-108.26,39.22],[-108.19,39.36],[-108.08,39.42],[-107.98,39.48],[-107.86,39.52],[-107.7,39.53],[-107.53,39.57],[-107.41,39.56],[-107.24,39.57],[-107.08,39.65],[-106.83,39.66],[-106.72,39.71],[-106.61,39.66],[-106.46,39.61],[-106.31,39.65],[-106.2,39.51],[-106.11,39.59],[-105.94,39.68],[-105.74,39.69],[-105.67,39.76],[-105.53,39.74],[-105.4,39.73],[-105.28,39.71],[-105.18,39.66],[-105.12,39.56],[-105.0,39.49],[-104.91,39.43],[-104.9,39.28],[-104.85,39.19],[-104.86,39.09],[-104.82,39.0],[-104.83,38.88]] },
      { n: "Denver", lat: 39.7392, lon: -104.9903, c: US, s: "Colorado", d0: "2019-06-15", d1: "2019-06-15", lvl: "stayed", by: "drive", p: [[-104.83,38.83],[-104.81,38.94],[-104.86,39.09],[-104.85,39.19],[-104.9,39.28],[-104.86,39.37],[-104.88,39.51],[-104.91,39.65],[-105.0,39.72]] }
    ]
  },
  {
    id: "move-in-2020", who: ["me"], name: "Move-in at Notre Dame", year: 2020, kind: "family", status: "visited",
    note: "Flew to Detroit and drove through Toledo to South Bend.",
    stops: [
      { n: "Detroit", lat: 42.2162, lon: -83.3554, c: US, s: "Michigan", d0: "2020-07-31", d1: "2020-07-31", lvl: "passed", note: "Landed at DTW", by: "fly" },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2020-07-31", d1: "2020-08-03", lvl: "stayed", by: "drive", p: [[-83.4,42.2],[-83.36,42.01],[-83.53,41.74],[-83.55,41.65]] },
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2020-08-04", d1: "2020-08-07", lvl: "stayed", by: "drive", p: [[-83.55,41.65],[-83.64,41.59],[-83.82,41.61],[-84.03,41.6],[-84.35,41.59],[-84.59,41.62],[-84.72,41.63],[-84.86,41.66],[-84.95,41.72],[-85.21,41.76],[-85.44,41.75],[-85.59,41.75],[-85.72,41.74],[-85.99,41.73],[-86.12,41.73]] }
    ]
  },
  {
    id: "move-in-family-2020", who: ["sister", "mom", "dad"], name: "Move-in at Notre Dame", year: 2020, kind: "family", status: "visited",
    note: "Flew to Detroit and drove through Toledo to South Bend, then a night in Chicago.",
    stops: [
      { n: "Detroit", lat: 42.2162, lon: -83.3554, c: US, s: "Michigan", d0: "2020-07-31", d1: "2020-07-31", lvl: "passed", note: "Landed at DTW", by: "fly" },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2020-07-31", d1: "2020-08-03", lvl: "stayed", by: "drive", p: [[-83.4,42.2],[-83.36,42.01],[-83.53,41.74],[-83.55,41.65]] },
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2020-08-04", d1: "2020-08-05", lvl: "stayed", by: "drive", p: [[-83.55,41.65],[-83.64,41.59],[-83.82,41.61],[-84.03,41.6],[-84.35,41.59],[-84.59,41.62],[-84.72,41.63],[-84.86,41.66],[-84.95,41.72],[-85.21,41.76],[-85.44,41.75],[-85.59,41.75],[-85.72,41.74],[-85.99,41.73],[-86.12,41.73]] },
      { n: "Chicago", lat: 41.8781, lon: -87.6298, c: US, s: "Illinois", d0: "2020-08-06", d1: "2020-08-07", lvl: "stayed", by: "drive", p: [[-86.34,41.67],[-86.59,41.67],[-86.75,41.65],[-86.86,41.59],[-87.19,41.57],[-87.32,41.58],[-87.48,41.61],[-87.55,41.69],[-87.64,41.77],[-87.64,41.88]] }
    ]
  },
  {
    id: "acc-2020", from: "Phoenix", name: "ACC Championship", year: 2020, kind: "football", status: "visited",
    note: "Notre Dame vs Clemson at Bank of America Stadium.",
    stops: [{ n: "Charlotte", lat: 35.2271, lon: -80.8431, c: US, s: "North Carolina", d0: "2020-12-18", d1: "2020-12-20", lvl: "stayed" }]
  },
  {
    id: "rose-bowl-2021", from: "Phoenix", name: "Rose Bowl (CFP semifinal)", year: 2021, kind: "football", status: "visited",
    note: "Notre Dame vs Alabama, played at AT&T Stadium that year. Flew Phoenix to Dallas.",
    stops: [{ n: "Arlington", lat: 32.7357, lon: -97.1081, c: US, s: "Texas", d0: "2020-12-31", d1: "2021-01-02", lvl: "stayed" }]
  },
  {
    id: "march-madness-2021", name: "March Madness in Indiana", year: 2021, kind: "sports", status: "likely",
    note: "The whole 2021 tournament was played in Indiana. Lucas Oil Stadium is on the attended list.",
    stops: [{ n: "Indianapolis", lat: 39.7684, lon: -86.1581, c: US, s: "Indiana", d0: "2021-03-18", d1: "2021-03-22", lvl: "stayed" }]
  },
  {
    id: "cabo-2021", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Cabo San Lucas", year: 2021, kind: "family", status: "visited",
    note: "A week at the tip of Baja California.",
    stops: [
      { n: "Cabo San Lucas", lat: 22.8905, lon: -109.9167, c: "Mexico", d0: "2021-05-30", d1: "2021-06-04", lvl: "stayed" }
    ]
  },
  {
    id: "rocky-point-2021", who: ["me"], from: "Phoenix", name: "Rocky Point", year: 2021, kind: "trip", status: "visited", approx: true, backBy: "drive",
    note: "Fourth of July weekend in Puerto Peñasco.",
    stops: [
      { n: "Puerto Peñasco", lat: 31.3266, lon: -113.58, c: "Mexico", d0: "2021-07-04", d1: "2021-07-04", lvl: "stayed", by: "drive" }
    ]
  },
  {
    id: "wisconsin-2021", name: "Notre Dame vs Wisconsin", year: 2021, kind: "football", status: "visited",
    note: "Shamrock Series game at Soldier Field.",
    stops: [{ n: "Chicago", lat: 41.8781, lon: -87.6298, c: US, s: "Illinois", d0: "2021-09-25", d1: "2021-09-25", lvl: "visited" }]
  },
  {
    id: "derby-2022", name: "Kentucky Derby", year: 2022, kind: "sports", status: "visited",
    note: "Two-day general admission for the Oaks and the Derby at Churchill Downs.",
    stops: [{ n: "Louisville", lat: 38.2527, lon: -85.7585, c: US, s: "Kentucky", d0: "2022-05-06", d1: "2022-05-07", lvl: "stayed" }]
  },
  {
    id: "oregon-2022", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Oregon", year: 2022, kind: "family", status: "visited",
    note: "Eugene, the Cascades waterfalls, Silver Falls, then up the coast to Cannon Beach and Astoria and back through Portland.",
    stops: [
      { n: "Eugene", lat: 44.0521, lon: -123.0868, c: US, s: "Oregon", d0: "2022-07-03", d1: "2022-07-03", lvl: "stayed" },
      { n: "Sahalie Falls", lat: 44.349, lon: -121.997, c: US, s: "Oregon", d0: "2022-07-04", d1: "2022-07-04", lvl: "visited" },
      { n: "Silver Falls State Park", lat: 44.878, lon: -122.656, c: US, s: "Oregon", d0: "2022-07-05", d1: "2022-07-05", lvl: "visited" },
      { n: "Lincoln City", lat: 44.9582, lon: -124.0178, c: US, s: "Oregon", d0: "2022-07-05", d1: "2022-07-06", lvl: "stayed" },
      { n: "Cannon Beach", lat: 45.8918, lon: -123.9615, c: US, s: "Oregon", d0: "2022-07-07", d1: "2022-07-07", lvl: "visited" },
      { n: "Astoria", lat: 46.1879, lon: -123.8313, c: US, s: "Oregon", d0: "2022-07-07", d1: "2022-07-07", lvl: "visited" },
      { n: "Portland", lat: 45.5152, lon: -122.6784, c: US, s: "Oregon", d0: "2022-07-07", d1: "2022-07-08", lvl: "stayed" }
    ]
  },
  {
    id: "shamrock-vegas-2022", who: ["me", "mom", "dad"], name: "Notre Dame vs BYU in Las Vegas", year: 2022, kind: "football", status: "visited",
    note: "Shamrock Series game at Allegiant Stadium, with the Bellagio fountains and Fremont Street.",
    stops: [
      { n: "Las Vegas", lat: 36.1699, lon: -115.1398, c: US, s: "Nevada", d0: "2022-10-07", d1: "2022-10-08", lvl: "stayed" }
    ]
  },
  {
    id: "washington-fall-break-2022", who: ["me"], name: "Fall Break in Washington, DC", year: 2022, kind: "education", status: "visited", approx: true,
    note: "School trip over fall break.",
    stops: [
      { n: "Washington", lat: 38.9072, lon: -77.0369, c: US, s: "District of Columbia", d0: "2022-10-17", d1: "2022-10-17", lvl: "stayed" }
    ]
  },
  {
    id: "rocky-point-2022", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Rocky Point", year: 2022, kind: "family", status: "visited",
    note: "Back to Puerto Peñasco.",
    stops: [
      { n: "Puerto Peñasco", lat: 31.3266, lon: -113.58, c: "Mexico", d0: "2022-12-28", d1: "2022-12-30", lvl: "stayed" }
    ]
  },
  {
    id: "study-abroad-2023", from: "Phoenix", name: "Study Abroad: London & Weekend Trips", year: 2023, kind: "study", status: "visited",
    note: "A semester in London with budget flights almost every weekend, most of them $33 to $71 each way. Premier League at Stamford Bridge, Craven Cottage and Old Trafford, Millwall at The Den, cricket at Lord's and the Grand National at Aintree.",
    stops: [
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-01-11", d1: "2023-02-16", lvl: "lived", note: "Flew Phoenix to Heathrow" },
      { n: "Stockholm", lat: 59.3293, lon: 18.0686, c: "Sweden", d0: "2023-02-17", d1: "2023-02-18", lvl: "stayed", st: "likely", note: "$33 from Stansted" },
      { n: "Copenhagen", lat: 55.6761, lon: 12.5683, c: "Denmark", d0: "2023-02-18", d1: "2023-02-19", lvl: "stayed", st: "likely" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-02-20", d1: "2023-03-02", lvl: "lived" },
      { n: "Salzburg", lat: 47.8095, lon: 13.055, c: "Austria", d0: "2023-03-03", d1: "2023-03-03", lvl: "stayed", st: "likely", note: "Sound of Music tour, Hohensalzburg Fortress" },
      { n: "Vienna", lat: 48.2082, lon: 16.3738, c: "Austria", d0: "2023-03-04", d1: "2023-03-05", lvl: "stayed", st: "likely", note: "Schönbrunn, the Ringstrasse, the Belvedere" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-06", d1: "2023-03-11", lvl: "lived" },
      { n: "Athens", lat: 37.9838, lon: 23.7275, c: "Greece", d0: "2023-03-12", d1: "2023-03-14", lvl: "stayed" },
      { n: "Santorini", lat: 36.4167, lon: 25.4324, c: "Greece", d0: "2023-03-15", d1: "2023-03-17", lvl: "stayed" },
      { n: "Athens", lat: 37.9838, lon: 23.7275, c: "Greece", d0: "2023-03-18", d1: "2023-03-18", lvl: "stayed" },
      { n: "Lisbon", lat: 38.7223, lon: -9.1393, c: "Portugal", d0: "2023-03-19", d1: "2023-03-19", lvl: "stayed" },
      { n: "Sintra", lat: 38.7979, lon: -9.3902, c: "Portugal", d0: "2023-03-20", d1: "2023-03-20", lvl: "visited" },
      { n: "Lisbon", lat: 38.7223, lon: -9.1393, c: "Portugal", d0: "2023-03-20", d1: "2023-03-21", lvl: "stayed" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-22", d1: "2023-03-22", lvl: "lived" },
      { n: "Amsterdam", lat: 52.3676, lon: 4.9041, c: "Netherlands", d0: "2023-03-23", d1: "2023-03-26", lvl: "stayed", st: "likely", note: "$53 flight" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-27", d1: "2023-04-05", lvl: "lived" },
      { n: "Lourdes", lat: 43.0947, lon: -0.0459, c: "France", d0: "2023-04-06", d1: "2023-04-06", lvl: "stayed", st: "likely", note: "Easter weekend" },
      { n: "Milan", lat: 45.4642, lon: 9.19, c: "Italy", d0: "2023-04-07", d1: "2023-04-07", lvl: "passed", st: "likely" },
      { n: "Florence", lat: 43.7696, lon: 11.2558, c: "Italy", d0: "2023-04-07", d1: "2023-04-07", lvl: "stayed", st: "likely", note: "Night train from Milan" },
      { n: "Rome", lat: 41.9028, lon: 12.4964, c: "Italy", d0: "2023-04-08", d1: "2023-04-10", lvl: "stayed", st: "likely", note: "Easter in Rome" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-04-11", d1: "2023-04-12", lvl: "lived" },
      { n: "Liverpool", lat: 53.4084, lon: -2.9916, c: "United Kingdom", d0: "2023-04-13", d1: "2023-04-13", lvl: "visited", note: "Grand National opening day at Aintree, Beatles tour" },
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2023-04-14", d1: "2023-04-15", lvl: "stayed", st: "likely", note: "$38 from Liverpool" },
      { n: "Madrid", lat: 40.4168, lon: -3.7038, c: "Spain", d0: "2023-04-16", d1: "2023-04-16", lvl: "stayed", st: "likely", note: "Train from Barcelona" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-04-17", d1: "2023-04-19", lvl: "lived", note: "Millwall at The Den on the 18th" },
      { n: "Munich", lat: 48.1351, lon: 11.582, c: "Germany", d0: "2023-04-20", d1: "2023-04-23", lvl: "stayed", st: "likely", note: "$34 out, $71 back" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-04-24", d1: "2023-05-05", lvl: "lived" },
      { n: "Manchester", lat: 53.4808, lon: -2.2426, c: "United Kingdom", d0: null, d1: null, lvl: "visited", note: "Old Trafford" },
      { n: "Edinburgh", lat: 55.9533, lon: -3.1883, c: "United Kingdom", d0: null, d1: null, lvl: "stayed", st: "likely", note: "Arthur's Seat, the castle, a whisky tasting" },
      { n: "Lucerne", lat: 47.0502, lon: 8.3093, c: "Switzerland", d0: null, d1: null, lvl: "stayed", st: "likely", note: "Mount Pilatus, Lake Lucerne, the Lion Monument" },
      { n: "Zurich", lat: 47.3769, lon: 8.5417, c: "Switzerland", d0: null, d1: null, lvl: "stayed", st: "likely" }
    ]
  },
  {
    id: "visit-london-2023", who: ["sister", "mom", "dad"], from: "Phoenix", name: "London, Greece & Lisbon", year: 2023, kind: "family", status: "visited",
    note: "Spring break visit during the London semester, then Athens, Santorini and Lisbon.",
    stops: [
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-11", d1: "2023-03-11", lvl: "stayed" },
      { n: "Athens", lat: 37.9838, lon: 23.7275, c: "Greece", d0: "2023-03-12", d1: "2023-03-14", lvl: "stayed" },
      { n: "Santorini", lat: 36.4167, lon: 25.4324, c: "Greece", d0: "2023-03-15", d1: "2023-03-17", lvl: "stayed" },
      { n: "Athens", lat: 37.9838, lon: 23.7275, c: "Greece", d0: "2023-03-18", d1: "2023-03-18", lvl: "stayed" },
      { n: "Lisbon", lat: 38.7223, lon: -9.1393, c: "Portugal", d0: "2023-03-19", d1: "2023-03-19", lvl: "stayed" },
      { n: "Sintra", lat: 38.7979, lon: -9.3902, c: "Portugal", d0: "2023-03-20", d1: "2023-03-20", lvl: "visited" },
      { n: "Lisbon", lat: 38.7223, lon: -9.1393, c: "Portugal", d0: "2023-03-20", d1: "2023-03-21", lvl: "stayed" }
    ]
  },
  {
    id: "las-vegas-2023", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Las Vegas", year: 2023, kind: "family", status: "visited",
    note: "Three days on the Strip.",
    stops: [
      { n: "Las Vegas", lat: 36.1699, lon: -115.1398, c: US, s: "Nevada", d0: "2023-06-14", d1: "2023-06-16", lvl: "stayed" }
    ]
  },
  {
    id: "barcelona-italy-2024", who: ["sister", "mom", "dad"], from: "Phoenix", name: "Barcelona & Italy", year: 2024, kind: "family", status: "visited",
    note: "Barcelona, Milan, Lake Como and Florence, with a day in Sitges.",
    stops: [
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2024-03-13", d1: "2024-03-13", lvl: "stayed" },
      { n: "Milan", lat: 45.4642, lon: 9.19, c: "Italy", d0: "2024-03-14", d1: "2024-03-14", lvl: "stayed" },
      { n: "Lake Como", lat: 45.987, lon: 9.2572, c: "Italy", d0: "2024-03-15", d1: "2024-03-15", lvl: "visited" },
      { n: "Milan", lat: 45.4642, lon: 9.19, c: "Italy", d0: "2024-03-15", d1: "2024-03-15", lvl: "stayed" },
      { n: "Florence", lat: 43.7696, lon: 11.2558, c: "Italy", d0: "2024-03-16", d1: "2024-03-17", lvl: "stayed" },
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2024-03-18", d1: "2024-03-18", lvl: "stayed" },
      { n: "Sitges", lat: 41.237, lon: 1.8059, c: "Spain", d0: "2024-03-19", d1: "2024-03-19", lvl: "visited" },
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2024-03-19", d1: "2024-03-20", lvl: "stayed" }
    ]
  },
  {
    id: "cancun-2024", name: "Spring Break in Cancún", year: 2024, kind: "trip", status: "visited",
    note: "South Bend to O'Hare to Cancún, with a day trip to Chichén Itzá, a cenote and Valladolid.",
    stops: [
      { n: "Chicago", lat: 41.9802, lon: -87.909, c: US, s: "Illinois", d0: "2024-03-09", d1: "2024-03-09", lvl: "passed", note: "O'Hare" },
      { n: "Cancún", lat: 21.1619, lon: -86.8515, c: "Mexico", d0: "2024-03-09", d1: "2024-03-10", lvl: "stayed" },
      { n: "Chichén Itzá", lat: 20.6843, lon: -88.5678, c: "Mexico", d0: "2024-03-11", d1: "2024-03-11", lvl: "visited" },
      { n: "Valladolid", lat: 20.6896, lon: -88.2023, c: "Mexico", d0: "2024-03-11", d1: "2024-03-11", lvl: "visited", note: "Swam at Cenote Ixtahtún on the way" },
      { n: "Cancún", lat: 21.1619, lon: -86.8515, c: "Mexico", d0: "2024-03-12", d1: "2024-03-13", lvl: "stayed" }
    ]
  },
  {
    id: "asia-2024", name: "Solo Backpacking Asia", year: 2024, kind: "trip", status: "visited",
    note: "Two months after graduation: Vancouver, the length of Vietnam, Bali, Thailand and Cambodia with friends, then Seoul and Japan, and home through Honolulu. Ballgames at the Tokyo Dome and in Hiroshima.",
    stops: [
      { n: "Vancouver", lat: 49.2827, lon: -123.1207, c: "Canada", d0: "2024-05-29", d1: "2024-05-31", lvl: "stayed", note: "Hostel stopover on the way out" },
      { n: "Incheon", lat: 37.4602, lon: 126.4407, c: "South Korea", d0: "2024-06-01", d1: "2024-06-01", lvl: "passed", note: "Layover" },
      { n: "Ho Chi Minh City", lat: 10.8231, lon: 106.6297, c: "Vietnam", d0: "2024-06-01", d1: "2024-06-02", lvl: "stayed", note: "War Remnants Museum, Jade Emperor Pagoda, Binh Tay Market" },
      { n: "Da Nang", lat: 16.0544, lon: 108.2022, c: "Vietnam", d0: "2024-06-03", d1: "2024-06-03", lvl: "stayed" },
      { n: "Hội An", lat: 15.8801, lon: 108.338, c: "Vietnam", d0: "2024-06-04", d1: "2024-06-05", lvl: "stayed" },
      { n: "Huế", lat: 16.4637, lon: 107.5909, c: "Vietnam", d0: "2024-06-06", d1: "2024-06-06", lvl: "stayed" },
      { n: "Phong Nha", lat: 17.5906, lon: 106.2836, c: "Vietnam", d0: "2024-06-07", d1: "2024-06-07", lvl: "stayed" },
      { n: "Ninh Bình", lat: 20.2506, lon: 105.9745, c: "Vietnam", d0: "2024-06-08", d1: "2024-06-08", lvl: "stayed" },
      { n: "Hanoi", lat: 21.0278, lon: 105.8342, c: "Vietnam", d0: "2024-06-09", d1: "2024-06-09", lvl: "stayed" },
      { n: "Sa Pa", lat: 22.3364, lon: 103.8438, c: "Vietnam", d0: "2024-06-10", d1: "2024-06-11", lvl: "stayed" },
      { n: "Hanoi", lat: 21.0278, lon: 105.8342, c: "Vietnam", d0: "2024-06-12", d1: "2024-06-13", lvl: "stayed" },
      { n: "Singapore", lat: 1.3521, lon: 103.8198, c: "Singapore", d0: "2024-06-14", d1: "2024-06-17", lvl: "stayed", st: "likely" },
      { n: "Ubud", lat: -8.5069, lon: 115.2625, c: "Indonesia", d0: "2024-06-18", d1: "2024-06-20", lvl: "stayed", note: "Bali" },
      { n: "Ko Pha Ngan", lat: 9.7319, lon: 100.0136, c: "Thailand", d0: "2024-06-21", d1: "2024-06-25", lvl: "stayed", st: "likely" },
      { n: "Bangkok", lat: 13.7563, lon: 100.5018, c: "Thailand", d0: "2024-06-26", d1: "2024-06-27", lvl: "stayed", note: "Met up with friends" },
      { n: "Chiang Mai", lat: 18.7883, lon: 98.9853, c: "Thailand", d0: "2024-06-28", d1: "2024-06-30", lvl: "stayed" },
      { n: "Siem Reap", lat: 13.3633, lon: 103.8564, c: "Cambodia", d0: "2024-07-01", d1: "2024-07-03", lvl: "stayed", note: "Angkor Wat by tuk-tuk" },
      { n: "Bangkok", lat: 13.7563, lon: 100.5018, c: "Thailand", d0: "2024-07-04", d1: "2024-07-05", lvl: "stayed" },
      { n: "Beijing", lat: 39.5098, lon: 116.4105, c: "China", d0: "2024-07-06", d1: "2024-07-06", lvl: "passed", note: "Layover at Daxing" },
      { n: "Seoul", lat: 37.5665, lon: 126.978, c: "South Korea", d0: "2024-07-06", d1: "2024-07-08", lvl: "stayed" },
      { n: "Hiroshima", lat: 34.3853, lon: 132.4553, c: "Japan", d0: "2024-07-09", d1: "2024-07-10", lvl: "stayed", note: "Carp game at Mazda Stadium" },
      { n: "Osaka", lat: 34.6937, lon: 135.5023, c: "Japan", d0: "2024-07-11", d1: "2024-07-15", lvl: "stayed", note: "Dotonbori, Osaka Castle, Kuromon Market" },
      { n: "Tokyo", lat: 35.6762, lon: 139.6503, c: "Japan", d0: "2024-07-16", d1: "2024-07-23", lvl: "stayed", note: "Giants game at the Tokyo Dome" },
      { n: "Honolulu", lat: 21.3069, lon: -157.8583, c: US, s: "Hawaii", d0: "2024-07-23", d1: "2024-07-25", lvl: "stayed" },
      { n: "Chicago", lat: 41.9802, lon: -87.909, c: US, s: "Illinois", d0: "2024-07-26", d1: "2024-07-26", lvl: "passed", note: "Landed at O'Hare" }
    ]
  },
  {
    id: "texas-am-2024", name: "Notre Dame at Texas A&M", year: 2024, kind: "football", status: "visited",
    note: "Season opener at Kyle Field. Flew Cincinnati to Houston.",
    stops: [
      { n: "Houston", lat: 29.9902, lon: -95.3368, c: US, s: "Texas", d0: "2024-08-30", d1: "2024-08-30", lvl: "passed" },
      { n: "College Station", lat: 30.628, lon: -96.3344, c: US, s: "Texas", d0: "2024-08-30", d1: "2024-09-02", lvl: "stayed", note: "Kyle Field, the Bush Library" }
    ]
  },
  {
    id: "orange-bowl-2025", who: ["me"], name: "Orange Bowl (CFP semifinal)", year: 2025, kind: "football", status: "visited",
    note: "Notre Dame vs Penn State at Hard Rock Stadium.",
    stops: [
      { n: "Miami Gardens", lat: 25.958, lon: -80.2389, c: US, s: "Florida", d0: "2025-01-09", d1: "2025-01-09", lvl: "stayed" }
    ]
  },
  {
    id: "title-game-2025", who: ["me"], name: "National Championship", year: 2025, kind: "football", status: "visited",
    note: "Notre Dame vs Ohio State at Mercedes-Benz Stadium.",
    stops: [
      { n: "Atlanta", lat: 33.749, lon: -84.388, c: US, s: "Georgia", d0: "2025-01-18", d1: "2025-01-21", lvl: "stayed" }
    ]
  },
  {
    id: "southeast-asia-2025", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Bali, Vietnam & Singapore", year: 2025, kind: "family", status: "visited", approx: true,
    note: "Ubud and the Gili Islands, then Hanoi, Ha Long Bay and Ho Chi Minh City.",
    stops: [
      { n: "Ubud", lat: -8.5069, lon: 115.2625, c: "Indonesia", d0: "2025-06-15", d1: "2025-06-16", lvl: "stayed", note: "Bali" },
      { n: "Gili Trawangan", lat: -8.3505, lon: 116.0419, c: "Indonesia", d0: "2025-06-17", d1: "2025-06-19", lvl: "stayed" },
      { n: "Kuta", lat: -8.7233, lon: 115.1723, c: "Indonesia", d0: "2025-06-20", d1: "2025-06-21", lvl: "stayed", note: "Bali" },
      { n: "Hanoi", lat: 21.0278, lon: 105.8342, c: "Vietnam", d0: "2025-06-22", d1: "2025-06-22", lvl: "stayed" },
      { n: "Ha Long Bay", lat: 20.864, lon: 107.076, c: "Vietnam", d0: "2025-06-23", d1: "2025-06-24", lvl: "stayed" },
      { n: "Hanoi", lat: 21.0278, lon: 105.8342, c: "Vietnam", d0: "2025-06-25", d1: "2025-06-25", lvl: "stayed" },
      { n: "Ho Chi Minh City", lat: 10.8231, lon: 106.6297, c: "Vietnam", d0: "2025-06-26", d1: "2025-06-27", lvl: "stayed" },
      { n: "Củ Chi", lat: 11.061, lon: 106.529, c: "Vietnam", d0: "2025-06-28", d1: "2025-06-28", lvl: "visited" },
      { n: "Ho Chi Minh City", lat: 10.8231, lon: 106.6297, c: "Vietnam", d0: "2025-06-28", d1: "2025-06-28", lvl: "stayed" },
      { n: "Singapore", lat: 1.3521, lon: 103.8198, c: "Singapore", d0: "2025-06-29", d1: "2025-06-29", lvl: "passed", note: "Changi Airport" }
    ]
  },
  {
    id: "pittsburgh-2025", name: "Pittsburgh Weekend", year: 2025, kind: "sports", status: "visited",
    note: "Reds at PNC Park, the Warhol, the Cathedral of Learning and the Duquesne Incline.",
    stops: [{ n: "Pittsburgh", lat: 40.4406, lon: -79.9959, c: US, s: "Pennsylvania", d0: "2025-08-08", d1: "2025-08-10", lvl: "stayed" }]
  },
  {
    id: "mexico-city-2025", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Mexico City", year: 2025, kind: "family", status: "visited",
    note: "The Basilica of Guadalupe, Chapultepec Castle, Xochimilco, the Vasconcelos Library and lucha libre.",
    stops: [{ n: "Mexico City", lat: 19.4326, lon: -99.1332, c: "Mexico", d0: "2025-11-21", d1: "2025-11-26", lvl: "stayed" }]
  },
  {
    id: "dana-point-2026", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Dana Point", year: 2026, kind: "trip", status: "visited",
    note: "Whale watching, the Bluff Top Trail, 1000 Steps Beach and the Pirate Tower in Laguna.",
    stops: [{ n: "Dana Point", lat: 33.4672, lon: -117.6981, c: US, s: "California", d0: "2026-04-23", d1: "2026-04-25", lvl: "stayed" }]
  },
  {
    id: "yellowstone-2026", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Yellowstone & Bozeman", year: 2026, kind: "family", status: "visited",
    note: "Old Faithful and the geyser basins one day, Mammoth Hot Springs and the north side another, then the mountains around Bozeman.",
    stops: [
      { n: "Bozeman", lat: 45.677, lon: -111.0429, c: US, s: "Montana", d0: "2026-06-15", d1: "2026-06-15", lvl: "stayed" },
      { n: "Yellowstone", lat: 44.46, lon: -110.828, c: US, s: "Wyoming", d0: "2026-06-16", d1: "2026-06-16", lvl: "visited", note: "Old Faithful and the geyser basins" },
      { n: "Bozeman", lat: 45.677, lon: -111.0429, c: US, s: "Montana", d0: "2026-06-16", d1: "2026-06-17", lvl: "stayed" },
      { n: "Mammoth Hot Springs", lat: 44.9766, lon: -110.7041, c: US, s: "Wyoming", d0: "2026-06-18", d1: "2026-06-18", lvl: "visited" },
      { n: "Bozeman", lat: 45.677, lon: -111.0429, c: US, s: "Montana", d0: "2026-06-18", d1: "2026-06-23", lvl: "stayed" }
    ]
  },
  {
    id: "san-diego-2026", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "San Diego", year: 2026, kind: "family", status: "visited",
    note: "Fourth of July weekend.",
    stops: [
      { n: "San Diego", lat: 32.7157, lon: -117.1611, c: US, s: "California", d0: "2026-07-02", d1: "2026-07-04", lvl: "stayed" }
    ]
  },
  {
    id: "sports-venues", name: "Ballparks, Stadiums & Racetracks", year: null, kind: "sports", status: "visited",
    note: "Cities known only from the attended-venues map. Dates were not recorded.",
    stops: [
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", lvl: "visited", note: "Mud Hens" },
      { n: "Detroit", lat: 42.3314, lon: -83.0458, c: US, s: "Michigan", lvl: "visited", note: "Comerica Park" },
      { n: "San Francisco", lat: 37.7749, lon: -122.4194, c: US, s: "California", lvl: "visited", note: "Oracle Park" },
      { n: "Denver", lat: 39.7392, lon: -104.9903, c: US, s: "Colorado", lvl: "visited", note: "Coors Field" },
      { n: "St. Louis", lat: 38.627, lon: -90.1994, c: US, s: "Missouri", lvl: "visited", note: "Busch Stadium" },
      { n: "Collinsville", lat: 38.6611, lon: -90.0363, c: US, s: "Illinois", lvl: "visited", note: "Fairmount Park" },
      { n: "Eugene", lat: 44.0521, lon: -123.0868, c: US, s: "Oregon", lvl: "visited", note: "PK Park" },
      { n: "Houston", lat: 29.7604, lon: -95.3698, c: US, s: "Texas", lvl: "visited", note: "Minute Maid Park" },
      { n: "Toronto", lat: 43.6532, lon: -79.3832, c: "Canada", lvl: "visited", note: "Rogers Centre" },
      { n: "Hamilton", lat: 43.2557, lon: -79.8711, c: "Canada", lvl: "visited", note: "Tiger-Cats" },
      { n: "Bloomington", lat: 39.1653, lon: -86.5264, c: US, s: "Indiana", lvl: "visited", note: "IU Memorial Stadium" },
      { n: "Columbus", lat: 39.9612, lon: -82.9988, c: US, s: "Ohio", lvl: "visited", note: "Ohio Stadium" },
      { n: "Los Angeles", lat: 34.0522, lon: -118.2437, c: US, s: "California", lvl: "visited", note: "LA Memorial Coliseum" },
      { n: "Durham", lat: 35.994, lon: -78.8986, c: US, s: "North Carolina", lvl: "visited", note: "Wallace Wade Stadium" },
      { n: "Clemson", lat: 34.6834, lon: -82.8374, c: US, s: "South Carolina", lvl: "visited", note: "Memorial Stadium" },
      { n: "Fayetteville", lat: 36.0626, lon: -94.1574, c: US, s: "Arkansas", lvl: "visited", note: "Razorback Stadium" },
      { n: "Lexington", lat: 38.0406, lon: -84.5037, c: US, s: "Kentucky", lvl: "visited", note: "Rupp Arena" },
      { n: "Indian Wells", lat: 33.7175, lon: -116.3408, c: US, s: "California", lvl: "visited", note: "Tennis" },
      { n: "Las Vegas", lat: 36.1699, lon: -115.1398, c: US, s: "Nevada", lvl: "visited", note: "Allegiant Stadium" },
      { n: "Kansas City", lat: 39.0997, lon: -94.5786, c: US, s: "Missouri", lvl: "visited", note: "Arrowhead" },
      { n: "Elmont", lat: 40.7095, lon: -73.7205, c: US, s: "New York", lvl: "visited", note: "Belmont Park" },
      { n: "Mason", lat: 39.3505, lon: -84.2751, c: US, s: "Ohio", lvl: "visited", note: "Cincinnati Open tennis" }
    ]
  },

  /* Planned, not (yet) taken: drawn as dashed ghost routes */
  {
    id: "tokyo-olympics-2020", name: "Tokyo Olympics (cancelled)", year: 2020, kind: "sports", status: "planned",
    note: "Flights through Shanghai and a stop in Beijing were priced before the Games were postponed.",
    stops: [
      { n: "Shanghai", lat: 31.2304, lon: 121.4737, c: "China", d0: "2020-07-14", d1: "2020-07-16", lvl: "stayed" },
      { n: "Beijing", lat: 39.9042, lon: 116.4074, c: "China", d0: "2020-07-17", d1: "2020-07-20", lvl: "stayed" },
      { n: "Tokyo", lat: 35.6762, lon: 139.6503, c: "Japan", d0: "2020-07-24", d1: "2020-08-02", lvl: "stayed" }
    ]
  },
  {
    id: "natty-2021", name: "National Championship (didn't go)", year: 2021, kind: "football", status: "planned",
    stops: [{ n: "Miami Gardens", lat: 25.958, lon: -80.2389, c: US, s: "Florida", d0: "2021-01-11", d1: "2021-01-11", lvl: "stayed" }]
  },
  {
    id: "fsu-2021", name: "Notre Dame at Florida State (didn't go)", year: 2021, kind: "football", status: "planned",
    stops: [{ n: "Tallahassee", lat: 30.4383, lon: -84.2807, c: US, s: "Florida", d0: "2021-09-04", d1: "2021-09-05", lvl: "stayed" }]
  },
  {
    id: "vt-2021", name: "Notre Dame at Virginia Tech (didn't go)", year: 2021, kind: "football", status: "planned",
    stops: [{ n: "Blacksburg", lat: 37.2296, lon: -80.4139, c: US, s: "Virginia", d0: "2021-10-09", d1: "2021-10-09", lvl: "stayed" }]
  },
  {
    id: "michigan-2021", name: "The Big House (didn't go)", year: 2021, kind: "football", status: "planned",
    stops: [{ n: "Ann Arbor", lat: 42.2808, lon: -83.743, c: US, s: "Michigan", d0: "2021-10-16", d1: "2021-10-16", lvl: "visited" }]
  },
  {
    id: "pcb-2022", name: "Panama City Beach spring break (idea)", year: 2022, kind: "trip", status: "planned",
    stops: [{ n: "Panama City Beach", lat: 30.1766, lon: -85.8055, c: US, s: "Florida", d0: "2022-03-10", d1: "2022-03-14", lvl: "stayed" }]
  },
  {
    id: "europa-2022", name: "Europa 2022 backpacking plan", year: 2022, kind: "trip", status: "planned",
    note: "A 108-day summer plan: New York to Moscow, then north through Scandinavia and back to the British Isles.",
    stops: [
      { n: "Moscow", lat: 55.7558, lon: 37.6173, c: "Russia", d0: "2022-05-24", d1: "2022-05-27", lvl: "stayed" },
      { n: "St. Petersburg", lat: 59.9311, lon: 30.3609, c: "Russia", d0: "2022-05-28", d1: "2022-05-31", lvl: "stayed" },
      { n: "Stockholm", lat: 59.3293, lon: 18.0686, c: "Sweden", d0: "2022-06-01", d1: "2022-06-02", lvl: "stayed" },
      { n: "Oslo", lat: 59.9139, lon: 10.7522, c: "Norway", d0: "2022-06-03", d1: "2022-06-04", lvl: "stayed" },
      { n: "Edinburgh", lat: 55.9533, lon: -3.1883, c: "United Kingdom", d0: "2022-06-05", d1: "2022-06-06", lvl: "stayed" },
      { n: "Dublin", lat: 53.3498, lon: -6.2603, c: "Ireland", d0: "2022-06-07", d1: "2022-06-08", lvl: "stayed" },
      { n: "Belfast", lat: 54.5973, lon: -5.9301, c: "United Kingdom", d0: "2022-06-09", d1: "2022-06-10", lvl: "stayed" }
    ]
  },
  {
    id: "navy-2023", name: "Navy in Dublin (didn't go)", year: 2023, kind: "football", status: "planned",
    stops: [{ n: "Dublin", lat: 53.3498, lon: -6.2603, c: "Ireland", d0: "2023-08-25", d1: "2023-08-27", lvl: "stayed" }]
  },
  {
    id: "stanford-2023", name: "Notre Dame at Stanford (didn't go)", year: 2023, kind: "football", status: "planned",
    stops: [{ n: "Palo Alto", lat: 37.4419, lon: -122.143, c: US, s: "California", d0: "2023-11-25", d1: "2023-11-25", lvl: "stayed" }]
  },
  {
    id: "sugar-bowl-2025", name: "Sugar Bowl (didn't go)", year: 2025, kind: "football", status: "planned",
    stops: [{ n: "New Orleans", lat: 29.9511, lon: -90.0715, c: US, s: "Louisiana", d0: "2025-01-01", d1: "2025-01-02", lvl: "stayed" }]
  },
  {
    id: "byu-2026", name: "Notre Dame at BYU (planned)", year: 2026, kind: "football", status: "planned",
    stops: [{ n: "Provo", lat: 40.2338, lon: -111.6585, c: US, s: "Utah", d0: null, d1: null, lvl: "stayed" }]
  }
];

/* Road-trip ideas, drawn on request from the Ideas tab */
const IDEAS = [
  { id: "big-loop", name: "The Big Loop", note: "Phoenix to Yosemite, up the Oregon coast range to Portland, across to Yellowstone and back.",
    stops: [["Phoenix", 33.4484, -112.074], ["Yosemite", 37.8651, -119.5383], ["Sequoia", 36.4864, -118.5658], ["Medford", 42.3265, -122.8756], ["Bend", 44.0582, -121.3153], ["Eugene", 44.0521, -123.0868], ["Portland", 45.5152, -122.6784], ["Spokane", 47.6588, -117.426], ["Helena", 46.5891, -112.0391], ["Yellowstone", 44.5979, -110.5612], ["Salt Lake City", 40.7608, -111.891], ["Phoenix", 33.4484, -112.074]] },
  { id: "zachs-adventure", name: "Across the Middle", note: "Phoenix to South Bend the long way: Yellowstone, Mount Rushmore, Minneapolis and Milwaukee.",
    stops: [["Phoenix", 33.4484, -112.074], ["Salt Lake City", 40.7608, -111.891], ["Yellowstone", 44.5979, -110.5612], ["Mount Rushmore", 43.8791, -103.4591], ["Minneapolis", 44.9778, -93.265], ["Milwaukee", 43.0389, -87.9065], ["South Bend", 41.6764, -86.252]] },
  { id: "pacific-nw", name: "Pacific Northwest Summer", note: "Seattle, Vancouver, Glacier, Bozeman and Boise.",
    stops: [["Phoenix", 33.4484, -112.074], ["Salt Lake City", 40.7608, -111.891], ["Boise", 43.615, -116.2023], ["Bend", 44.0582, -121.3153], ["Portland", 45.5152, -122.6784], ["Seattle", 47.6062, -122.3321], ["Vancouver", 49.2827, -123.1207], ["Spokane", 47.6588, -117.426], ["Glacier NP", 48.7596, -113.787], ["Bozeman", 45.677, -111.0429], ["Yellowstone", 44.5979, -110.5612]] },
  { id: "italy", name: "Italy by Train", note: "Paris to Florence, Pisa, Bologna, Verona and Rome.",
    stops: [["Paris", 48.8566, 2.3522], ["Verona", 45.4384, 10.9916], ["Bologna", 44.4949, 11.3426], ["Florence", 43.7696, 11.2558], ["Pisa", 43.7228, 10.4017], ["Rome", 41.9028, 12.4964]] }
];

/* Counties marked by hand (mob-rule style), keyed by 5-digit FIPS: 1 passed, 2 visited, 3 stayed, 4 lived.
   Seeded from my mob-rule county map image (Visited = 2, Slept At = 3, Lived At = 4); read automatically from the
   picture, so a few small counties may be off. Use "Edit counties" on the Counties tab, then "Copy for data.js". */
const COUNTY_LOG = {"01003":3,"01009":2,"01025":2,"01043":2,"01065":2,"01073":2,"01083":2,"01091":2,"01097":2,"01103":2,"01125":2,"04001":2,"04003":2,"04005":3,"04007":2,"04009":2,"04012":2,"04013":4,"04015":2,"04017":2,"04019":3,"04021":2,"04025":2,"04027":2,"05009":2,"05015":2,"05087":2,"05101":2,"05143":2,"06001":2,"06013":2,"06019":2,"06025":2,"06029":2,"06031":2,"06037":3,"06039":2,"06047":2,"06053":2,"06059":2,"06065":3,"06069":2,"06071":2,"06073":3,"06075":2,"06077":2,"06079":2,"06081":2,"06083":2,"06085":2,"06087":2,"06095":2,"06099":2,"06111":2,"08001":2,"08005":2,"08014":2,"08019":2,"08029":1,"08031":2,"08033":2,"08035":2,"08037":2,"08041":3,"08045":2,"08059":2,"08067":2,"08077":2,"08083":2,"08085":2,"08091":3,"08111":2,"08113":3,"08117":2,"09001":2,"09007":2,"09011":2,"11001":3,"12086":3,"12095":3,"13063":2,"13121":3,"15003":3,"17005":2,"17023":2,"17031":3,"17035":2,"17043":1,"17049":2,"17051":2,"17063":2,"17089":2,"17105":2,"17107":2,"17113":2,"17117":2,"17119":2,"17135":2,"17163":2,"17167":3,"17197":2,"18003":2,"18005":2,"18019":2,"18021":2,"18029":2,"18031":2,"18035":2,"18039":2,"18047":2,"18049":2,"18053":2,"18057":2,"18063":2,"18067":2,"18069":2,"18071":2,"18081":2,"18085":3,"18087":2,"18089":2,"18091":2,"18095":2,"18097":3,"18099":2,"18103":2,"18105":3,"18109":2,"18113":2,"18127":2,"18133":2,"18137":2,"18141":4,"18143":2,"18145":2,"18151":2,"18159":2,"18167":2,"18179":2,"18183":1,"20045":3,"20091":3,"20103":2,"20209":2,"21009":2,"21015":2,"21021":2,"21029":3,"21037":4,"21041":2,"21061":2,"21067":2,"21077":2,"21081":2,"21093":2,"21099":2,"21103":2,"21111":3,"21117":3,"21123":2,"21125":2,"21137":2,"21151":2,"21179":2,"21185":2,"21203":2,"21209":2,"21213":2,"21227":2,"21229":2,"21235":2,"22001":2,"22005":2,"22019":2,"22033":2,"22047":2,"22051":2,"22053":2,"22055":2,"22071":3,"22089":2,"22093":2,"22095":2,"22099":2,"22103":2,"22121":2,"23005":2,"23023":3,"23031":2,"24021":2,"24031":2,"24043":2,"25001":3,"25005":2,"25009":2,"25017":2,"25021":2,"25023":2,"25025":2,"26021":2,"26027":2,"26059":2,"26115":2,"26159":3,"26161":2,"26163":2,"27003":2,"27017":2,"27019":3,"27053":3,"27059":2,"27065":2,"27075":3,"27115":2,"27123":2,"27137":2,"28045":2,"28047":2,"28059":2,"29043":2,"29055":2,"29071":2,"29077":3,"29095":2,"29097":2,"29105":2,"29109":2,"29145":2,"29161":2,"29169":2,"29189":2,"29213":2,"29225":2,"29510":3,"30067":2,"32003":3,"33003":2,"33009":3,"33011":2,"33013":2,"33015":2,"33017":2,"33019":2,"34013":2,"34017":2,"34021":2,"34023":2,"34039":2,"35001":2,"35006":2,"35019":2,"35031":2,"35037":2,"35039":2,"35043":2,"35045":2,"35049":2,"35057":2,"36005":2,"36047":2,"36059":2,"36081":2,"36085":2,"36119":2,"37021":2,"37063":2,"37087":2,"37089":2,"37115":2,"37119":3,"37135":3,"37183":2,"39003":2,"39005":2,"39011":2,"39015":2,"39017":2,"39025":2,"39027":2,"39035":3,"39041":2,"39043":2,"39047":2,"39049":3,"39051":2,"39053":2,"39057":2,"39061":4,"39063":2,"39071":2,"39075":2,"39079":2,"39083":2,"39089":2,"39091":2,"39093":2,"39095":3,"39097":2,"39099":2,"39103":2,"39107":2,"39109":2,"39113":2,"39117":2,"39123":2,"39129":1,"39133":2,"39139":2,"39141":2,"39143":2,"39149":2,"39151":2,"39153":2,"39155":2,"39159":2,"39161":2,"39165":2,"39169":1,"39171":2,"39173":2,"40001":2,"40009":2,"40015":2,"40017":2,"40021":2,"40035":2,"40037":2,"40039":2,"40081":2,"40091":2,"40097":2,"40101":2,"40107":2,"40109":3,"40111":2,"40115":2,"40125":2,"40131":2,"40133":2,"40143":2,"40149":2,"41003":2,"41005":2,"41007":2,"41039":3,"41041":2,"41047":2,"41053":2,"41057":2,"41067":3,"41071":2,"42003":2,"42007":2,"42009":2,"42013":3,"42017":2,"42019":2,"42021":2,"42031":2,"42049":2,"42057":2,"42063":2,"42065":3,"42073":2,"42085":2,"42101":3,"42111":2,"42121":2,"42129":2,"44001":2,"44003":2,"44007":2,"44009":2,"45007":2,"45045":2,"45077":3,"47001":2,"47013":2,"47029":2,"47035":2,"47037":3,"47055":2,"47093":2,"47105":2,"47117":2,"47119":2,"47141":2,"47145":2,"47147":2,"47155":3,"47159":2,"47165":2,"47187":2,"47189":2,"48015":2,"48029":3,"48041":3,"48051":2,"48055":1,"48065":2,"48071":2,"48089":2,"48095":2,"48113":2,"48117":2,"48149":2,"48157":1,"48169":2,"48171":1,"48177":2,"48179":2,"48187":2,"48189":2,"48201":2,"48245":2,"48259":2,"48265":2,"48267":2,"48303":2,"48305":1,"48327":2,"48353":2,"48359":2,"48361":2,"48375":3,"48381":2,"48399":2,"48415":2,"48437":2,"48439":3,"48441":2,"48453":2,"48473":2,"48477":2,"48483":2,"49017":2,"49025":3,"49037":2,"50027":2,"51013":2,"51059":2,"51510":2,"51600":2,"51610":2,"51685":2,"53029":2,"53031":2,"53033":2,"53035":2,"53045":2,"53055":2,"53069":2,"54019":3,"54039":2,"54053":2,"54079":2};

/* World states and provinces marked by hand, keyed by Alt History Atlas region id (e.g. "JPN-1821"). Same levels as above. */
// Trips added with the "Add a trip" form on the site (Save to site copies them here).
const MY_TRIPS = [];

// Drives logged with the map's Edit > "Add a drive" box: routed along highways, counties passed through are counted.
const DRIVE_LOG = [];

const REGION_LOG = {};

/* Bucket-list items checked off, by list name and exact item name (see data/bucket.json). */
const BUCKET_DONE = { parks: ["Yellowstone National Park"], capitols: [], libraries: [], americana: [], stadiums: [] };
