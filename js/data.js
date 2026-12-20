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
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2022-12-31", d1: "2023-01-09", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2023-05-07", d1: "2023-05-18", note: "Home", summer: true },
  { n: "Cincinnati", lat: 39.1031, lon: -84.512, c: "United States of America", s: "Ohio", d0: "2023-05-19", d1: "2023-08-13", note: "Summer internship", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2023-06-17", d1: "2023-06-19", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2023-11-20", d1: "2023-11-25", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2023-12-16", d1: "2024-01-14", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2024-04-26", d1: "2024-04-28", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2024-05-20", d1: "2024-07-25", note: "Home", summer: true },
  { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-01-10", d1: "2023-05-06", note: "Study abroad semester" },
  { n: "Cincinnati", lat: 39.1031, lon: -84.512, c: "United States of America", s: "Ohio", d0: "2024-07-26", d1: null, note: "Living in Cincinnati" },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2024-08-27", d1: "2024-08-29", note: "Home", summer: true },
  { n: "Phoenix", lat: 33.4484, lon: -112.074, c: "United States of America", s: "Arizona", d0: "2024-12-19", d1: "2024-12-23", note: "Home", summer: true }
];

const CONTINENT = {
  "United States of America": "North America", "Canada": "North America", "Mexico": "North America",
  "Dominican Rep.": "North America", "Haiti": "North America", "Jamaica": "North America", "Cayman Is.": "North America", "Bahamas": "North America",
  "United Kingdom": "Europe", "France": "Europe", "Austria": "Europe", "Germany": "Europe", "Italy": "Europe",
  "Denmark": "Europe", "Sweden": "Europe", "Switzerland": "Europe", "Netherlands": "Europe", "Spain": "Europe",
  "Ireland": "Europe", "Norway": "Europe", "Russia": "Europe", "Poland": "Europe", "Czechia": "Europe",
  "Croatia": "Europe", "Greece": "Europe", "Portugal": "Europe", "Belgium": "Europe", "Hungary": "Europe", "Turkey": "Asia",
  "Vietnam": "Asia", "Japan": "Asia", "South Korea": "Asia", "China": "Asia", "Thailand": "Asia", "Cambodia": "Asia",
  "Singapore": "Asia", "Indonesia": "Asia", "Australia": "Oceania", "Malaysia": "Asia", "Philippines": "Asia", "Taiwan": "Asia"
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
    id: "disneyland-christmas-2007", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Disneyland at Christmas", year: 2007, kind: "family", status: "visited",
    note: "Three days at the parks right after Christmas.",
    stops: [
      { n: "Anaheim", lat: 33.8366, lon: -117.9143, c: US, s: "California", d0: "2007-12-26", d1: "2007-12-28", lvl: "stayed", note: "Disneyland" }
    ]
  },
  {
    id: "oahu-2008", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Oahu", year: 2008, kind: "family", status: "visited",
    note: "Spring break in Waikiki: Pearl Harbor, the windward beaches, the Polynesian Cultural Center and the aquarium.",
    stops: [
      { n: "Honolulu", lat: 21.2793, lon: -157.8292, c: US, s: "Hawaii", d0: "2008-03-07", d1: "2008-03-10", lvl: "stayed", note: "Waikiki and Pearl Harbor" },
      { n: "Laie", lat: 21.6396, lon: -157.9203, c: US, s: "Hawaii", d0: "2008-03-11", d1: "2008-03-11", lvl: "visited", note: "Polynesian Cultural Center" },
      { n: "Honolulu", lat: 21.2793, lon: -157.8292, c: US, s: "Hawaii", d0: "2008-03-11", d1: "2008-03-13", lvl: "stayed", note: "Waikiki and Pearl Harbor" },
      { n: "Honolulu", lat: 21.2793, lon: -157.8292, c: US, s: "Hawaii", d0: "2008-03-14", d1: "2008-03-14", lvl: "visited" }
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
      { n: "Crystal City", lat: 38.8576, lon: -77.0511, c: US, s: "Virginia", d0: "2011-03-11", d1: "2011-03-11", lvl: "stayed", note: "Hotel across the river from DC" },
      { n: "Arlington", lat: 38.8783, lon: -77.0687, c: US, s: "Virginia", d0: "2011-03-12", d1: "2011-03-12", lvl: "visited", note: "Arlington National Cemetery" },
      { n: "Washington", lat: 38.9072, lon: -77.0369, c: US, s: "District of Columbia", d0: "2011-03-12", d1: "2011-03-12", lvl: "visited", note: "Monuments and museums, by day from Crystal City" },
      { n: "Crystal City", lat: 38.8576, lon: -77.0511, c: US, s: "Virginia", d0: "2011-03-12", d1: "2011-03-17", lvl: "stayed" }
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
    id: "pacific-northwest-2012", backBy: "fly", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Seattle, Victoria & Vancouver", year: 2012, kind: "family", status: "visited", approx: true,
    note: "The Kitsap Peninsula and Seattle, then the car ferry to Victoria and Butchart Gardens, the ferry to Vancouver for bikes and the aquarium in Stanley Park, and the drive back down I-5.",
    stops: [
      { n: "Bainbridge Island", lat: 47.6262, lon: -122.5212, c: US, s: "Washington", d0: "2012-06-21", d1: "2012-06-21", lvl: "stayed", by: "fly" },
      { n: "Seattle", lat: 47.6062, lon: -122.3321, c: US, s: "Washington", d0: "2012-06-22", d1: "2012-06-22", lvl: "visited", note: "Bainbridge ferry", by: "boat", p: [[-122.51,47.62],[-122.4,47.61]] },
      { n: "Bainbridge Island", lat: 47.6262, lon: -122.5212, c: US, s: "Washington", d0: "2012-06-22", d1: "2012-06-22", lvl: "stayed", by: "boat", p: [[-122.4,47.61],[-122.51,47.62]] },
      { n: "Seattle", lat: 47.6062, lon: -122.3321, c: US, s: "Washington", d0: "2012-06-23", d1: "2012-06-23", lvl: "visited", note: "Space Needle and the music museum", by: "boat", p: [[-122.51,47.62],[-122.4,47.61]] },
      { n: "Bainbridge Island", lat: 47.6262, lon: -122.5212, c: US, s: "Washington", d0: "2012-06-23", d1: "2012-06-23", lvl: "stayed", by: "boat", p: [[-122.4,47.61],[-122.51,47.62]] },
      { n: "Port Angeles", lat: 48.1181, lon: -123.4307, c: US, s: "Washington", d0: "2012-06-24", d1: "2012-06-24", lvl: "passed", note: "Over the Hood Canal Bridge to the ferry", by: "drive", p: [[-122.52,47.65],[-122.6,47.7],[-122.646,47.735],[-122.64,47.8],[-122.63,47.86],[-122.7,47.9],[-122.8,47.93],[-122.88,48.0],[-122.98,48.05],[-123.1,48.08],[-123.25,48.1],[-123.4,48.11]], cs: ["53035","53031","53009"] },
      { n: "Victoria", lat: 48.4284, lon: -123.3656, c: "Canada", d0: "2012-06-24", d1: "2012-06-25", lvl: "stayed", note: "Car ferry across the Strait of Juan de Fuca", by: "boat", p: [[-123.43,48.13],[-123.4,48.28],[-123.37,48.42]] },
      { n: "Butchart Gardens", lat: 48.5636, lon: -123.4707, c: "Canada", d0: "2012-06-26", d1: "2012-06-26", lvl: "visited", by: "drive", p: [[-123.37,48.45],[-123.39,48.51],[-123.45,48.55]] },
      { n: "Tsawwassen", lat: 49.0067, lon: -123.13, c: "Canada", d0: "2012-06-26", d1: "2012-06-26", lvl: "passed", note: "BC Ferries from Swartz Bay, car aboard", by: "boat", p: [[-123.44,48.62],[-123.41,48.69],[-123.36,48.78],[-123.31,48.86],[-123.2,48.95]] },
      { n: "Vancouver", lat: 49.2827, lon: -123.1207, c: "Canada", d0: "2012-06-26", d1: "2012-06-28", lvl: "stayed", by: "drive", p: [[-123.08,49.03],[-123.08,49.13],[-123.13,49.2]] },
      { n: "Seattle", lat: 47.6062, lon: -122.3321, c: US, s: "Washington", d0: "2012-06-29", d1: "2012-06-29", lvl: "visited", by: "drive", p: [[-123.12,49.26],[-123.13,49.2],[-123.08,49.13],[-123.05,49.06],[-122.83,49.04],[-122.76,49.01],[-122.72,48.99],[-122.63,48.92],[-122.55,48.81],[-122.46,48.71],[-122.34,48.6],[-122.34,48.49],[-122.34,48.36],[-122.25,48.26],[-122.18,48.13],[-122.17,48.01],[-122.22,47.9],[-122.31,47.8],[-122.33,47.7]], cs: ["53073","53057","53061","53033"] }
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
    id: "miami-bahamas-2014", who: ["mom", "dad"], name: "Miami, Nassau & Key West", year: 2014, kind: "trip", status: "visited",
    note: "Miami Beach, a stop in Nassau, then Key West.",
    stops: [
      { n: "Miami Beach", lat: 25.7907, lon: -80.13, c: US, s: "Florida", d0: "2014-05-26", d1: "2014-05-26", lvl: "stayed" },
      { n: "Nassau", lat: 25.0443, lon: -77.3504, c: "Bahamas", d0: "2014-05-27", d1: "2014-05-28", lvl: "stayed" },
      { n: "Key West", lat: 24.5551, lon: -81.78, c: US, s: "Florida", d0: "2014-05-29", d1: "2014-05-30", lvl: "stayed" }
    ]
  },
  {
    id: "road-trip-2015", backBy: "drive", backP: [[-109.05,37.0],[-109.1,36.92],[-109.22,36.93],[-109.38,36.96],[-109.59,36.93],[-109.72,36.95],[-109.81,36.89],[-109.89,36.81],[-110.02,36.77],[-110.12,36.73],[-110.25,36.71],[-110.37,36.69],[-110.47,36.62],[-110.67,36.47],[-110.83,36.41],[-110.91,36.35],[-111.02,36.28],[-111.07,36.19],[-111.23,36.11],[-111.36,36.1],[-111.4,35.9],[-111.45,35.78],[-111.5,35.69],[-111.54,35.53],[-111.56,35.44],[-111.53,35.33],[-111.58,35.22],[-111.68,35.14],[-111.69,35.04],[-111.66,34.94],[-111.6,34.85],[-111.67,34.76],[-111.75,34.69],[-111.91,34.56],[-112.02,34.48],[-112.11,34.37],[-112.11,34.27],[-112.15,34.13],[-112.15,34.02],[-112.14,33.93],[-112.14,33.82],[-112.11,33.67],[-112.1,33.57],[-112.1,33.46]], who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Summer Road Trip", year: 2015, kind: "family", status: "visited", approx: true,
    note: "Five weeks around the country by car: Route 66 to St. Louis and Chicago, South Bend and Ohio, down through Nashville to the Gulf Coast, across Texas, and home through the San Juan Mountains.",
    stops: [
      { n: "Albuquerque", lat: 35.0844, lon: -106.6504, c: US, s: "New Mexico", d0: "2015-06-07", d1: "2015-06-07", lvl: "visited", by: "drive", p: [[-112.1,33.46],[-112.1,33.57],[-112.11,33.67],[-112.14,33.81],[-112.14,33.93],[-112.15,34.02],[-112.15,34.13],[-112.11,34.23],[-112.12,34.32],[-112.08,34.41],[-111.98,34.53],[-111.82,34.65],[-111.67,34.76],[-111.6,34.85],[-111.66,34.94],[-111.69,35.04],[-111.68,35.14],[-111.58,35.22],[-111.42,35.2],[-111.3,35.16],[-111.16,35.12],[-110.82,35.07],[-110.7,35.05],[-110.53,34.98],[-110.3,34.95],[-110.16,34.91],[-110.08,34.97],[-109.88,35.0],[-109.78,35.06],[-109.68,35.09],[-109.52,35.14],[-109.4,35.2],[-109.28,35.27],[-109.17,35.29],[-109.06,35.34],[-108.96,35.45],[-108.79,35.52],[-108.61,35.53],[-108.48,35.49],[-108.37,35.44],[-108.22,35.4],[-108.1,35.38],[-108.0,35.34],[-107.89,35.15],[-107.8,35.09],[-107.69,35.06],[-107.53,35.08],[-107.41,35.02],[-107.18,35.0],[-107.05,35.01],[-106.76,35.07]] },
      { n: "Amarillo", lat: 35.1992, lon: -101.845, c: US, s: "Texas", d0: "2015-06-07", d1: "2015-06-07", lvl: "stayed", by: "drive", p: [[-106.63,35.11],[-106.5,35.07],[-106.38,35.08],[-106.16,35.05],[-106.04,35.01],[-105.71,35.0],[-105.55,35.0],[-105.35,35.0],[-104.99,34.98],[-104.78,34.97],[-104.67,34.94],[-104.49,35.01],[-104.34,35.05],[-104.23,35.07],[-104.0,35.11],[-103.86,35.11],[-103.72,35.15],[-103.5,35.18],[-103.33,35.11],[-103.09,35.18],[-102.97,35.19],[-102.73,35.27],[-102.53,35.26],[-102.42,35.23],[-102.29,35.22],[-102.14,35.2],[-101.94,35.19]] },
      { n: "Oklahoma City", lat: 35.4676, lon: -97.5164, c: US, s: "Oklahoma", d0: "2015-06-08", d1: "2015-06-08", lvl: "stayed", by: "drive", p: [[-101.84,35.19],[-101.7,35.19],[-101.59,35.22],[-101.46,35.22],[-101.16,35.21],[-100.99,35.19],[-100.83,35.18],[-100.72,35.21],[-100.52,35.23],[-100.35,35.22],[-100.0,35.23],[-99.82,35.23],[-99.71,35.25],[-99.61,35.31],[-99.52,35.38],[-99.4,35.39],[-99.28,35.43],[-99.13,35.47],[-98.98,35.5],[-98.77,35.52],[-98.65,35.54],[-98.43,35.53],[-98.28,35.55],[-98.11,35.53],[-98.0,35.53],[-97.81,35.5],[-97.69,35.46],[-97.58,35.46]] },
      { n: "St. Louis", lat: 38.627, lon: -90.1994, c: US, s: "Missouri", d0: "2015-06-09", d1: "2015-06-11", lvl: "stayed", by: "drive", p: [[-97.51,35.48],[-97.43,35.6],[-97.13,35.64],[-97.02,35.69],[-96.71,35.75],[-96.41,35.84],[-96.31,35.91],[-96.19,35.99],[-96.07,36.07],[-95.99,36.15],[-95.86,36.16],[-95.73,36.19],[-95.6,36.3],[-95.47,36.35],[-95.39,36.43],[-95.28,36.51],[-95.2,36.59],[-95.08,36.67],[-94.93,36.73],[-94.85,36.88],[-94.68,36.95],[-94.58,37.0],[-94.48,37.04],[-94.38,37.08],[-93.89,37.07],[-93.68,37.16],[-93.5,37.18],[-93.36,37.24],[-93.24,37.24],[-93.12,37.27],[-92.97,37.3],[-92.9,37.37],[-92.83,37.53],[-92.71,37.6],[-92.58,37.73],[-92.47,37.76],[-92.32,37.78],[-92.17,37.82],[-92.02,37.87],[-91.94,37.94],[-91.81,37.94],[-91.63,38.0],[-91.53,38.04],[-91.34,38.11],[-91.19,38.2],[-91.09,38.3],[-90.97,38.37],[-90.88,38.45],[-90.73,38.49],[-90.62,38.52],[-90.49,38.54],[-90.36,38.55],[-90.2,38.63]] },
      { n: "Collinsville", lat: 38.6611, lon: -90.0363, c: US, s: "Illinois", d0: "2015-06-12", d1: "2015-06-12", lvl: "visited", by: "drive", p: [[-90.2,38.63],[-90.07,38.62]] },
      { n: "Springfield", lat: 39.7817, lon: -89.6501, c: US, s: "Illinois", d0: "2015-06-12", d1: "2015-06-13", lvl: "stayed", by: "drive", p: [[-90.03,38.66],[-89.92,38.72],[-89.89,38.81],[-89.84,38.89],[-89.75,38.97],[-89.75,39.09],[-89.64,39.24],[-89.65,39.68]] },
      { n: "Chicago", lat: 41.8781, lon: -87.6298, c: US, s: "Illinois", d0: "2015-06-14", d1: "2015-06-17", lvl: "stayed", by: "drive", p: [[-89.59,39.8],[-89.59,39.91],[-89.51,40.01],[-89.42,40.11],[-89.32,40.18],[-89.22,40.25],[-89.02,40.44],[-89.03,40.54],[-88.89,40.58],[-88.81,40.65],[-88.74,40.72],[-88.68,40.84],[-88.59,40.95],[-88.44,41.09],[-88.35,41.16],[-88.25,41.25],[-88.19,41.36],[-88.2,41.49],[-88.18,41.58],[-88.27,41.7],[-88.18,41.78],[-88.06,41.8],[-87.95,41.84],[-87.75,41.87]] },
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2015-06-18", d1: "2015-06-18", lvl: "visited", by: "drive", p: [[-87.64,41.88],[-87.64,41.79],[-87.55,41.69],[-87.48,41.61],[-87.32,41.58],[-87.19,41.57],[-86.9,41.58],[-86.79,41.63],[-86.67,41.68],[-86.34,41.67]] },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2015-06-18", d1: "2015-06-22", lvl: "stayed", by: "drive", p: [[-86.22,41.72],[-85.99,41.73],[-85.83,41.74],[-85.59,41.75],[-85.44,41.75],[-85.28,41.74],[-85.02,41.74],[-84.86,41.66],[-84.72,41.63],[-84.59,41.62],[-84.42,41.61],[-84.12,41.59],[-83.82,41.61],[-83.66,41.59],[-83.54,41.62]] },
      { n: "Canton", lat: 40.7989, lon: -81.3784, c: US, s: "Ohio", d0: "2015-06-23", d1: "2015-06-23", lvl: "visited", by: "drive", p: [[-83.49,41.63],[-83.46,41.53],[-83.19,41.42],[-83.09,41.36],[-82.86,41.35],[-82.64,41.32],[-82.36,41.34],[-82.25,41.38],[-82.13,41.39],[-82.0,41.38],[-81.83,41.34],[-81.67,41.29],[-81.51,41.19],[-81.5,41.09],[-81.49,40.99],[-81.42,40.92],[-81.41,40.83]] },
      { n: "Columbus", lat: 39.9612, lon: -82.9988, c: US, s: "Ohio", d0: "2015-06-23", d1: "2015-06-23", lvl: "stayed", by: "drive", p: [[-81.39,40.79],[-81.54,40.76],[-81.65,40.8],[-81.87,40.8],[-82.03,40.8],[-82.35,40.79],[-82.45,40.73],[-82.54,40.67],[-82.6,40.58],[-82.72,40.49],[-82.82,40.43],[-82.91,40.32],[-82.93,40.19],[-82.98,40.11],[-82.98,39.98]] },
      { n: "Louisville", lat: 38.2527, lon: -85.7585, c: US, s: "Kentucky", d0: "2015-06-24", d1: "2015-06-25", lvl: "stayed", by: "drive", p: [[-83.01,39.95],[-83.14,39.82],[-83.44,39.7],[-83.61,39.62],[-83.72,39.56],[-83.84,39.51],[-84.01,39.45],[-84.11,39.41],[-84.23,39.38],[-84.32,39.29],[-84.38,39.2],[-84.47,39.14],[-84.52,39.06],[-84.62,39.02],[-84.62,38.88],[-84.74,38.79],[-84.88,38.72],[-85.04,38.66],[-85.16,38.63],[-85.22,38.54],[-85.33,38.42],[-85.5,38.34],[-85.62,38.29]] },
      { n: "Nashville", lat: 36.1627, lon: -86.7816, c: US, s: "Tennessee", d0: "2015-06-26", d1: "2015-06-26", lvl: "stayed", by: "drive", p: [[-85.75,38.24],[-85.7,38.11],[-85.7,38.0],[-85.69,37.91],[-85.74,37.81],[-85.83,37.71],[-85.87,37.6],[-85.88,37.38],[-85.92,37.25],[-85.98,37.14],[-86.07,37.08],[-86.23,37.04],[-86.37,37.01],[-86.42,36.93],[-86.47,36.8],[-86.54,36.68],[-86.64,36.54],[-86.7,36.45],[-86.7,36.31],[-86.79,36.25],[-86.79,36.16]] },
      { n: "Tuscaloosa", lat: 33.2098, lon: -87.5692, c: US, s: "Alabama", d0: "2015-06-27", d1: "2015-06-27", lvl: "visited", by: "drive", p: [[-86.79,36.16],[-86.78,36.05],[-86.82,35.94],[-86.83,35.83],[-86.88,35.74],[-86.89,35.63],[-86.88,35.41],[-86.89,35.3],[-86.87,35.2],[-86.88,35.1],[-86.89,34.99],[-86.91,34.9],[-86.92,34.79],[-86.92,34.7],[-86.9,34.61],[-86.89,34.51],[-86.89,34.37],[-86.88,34.23],[-86.87,34.11],[-86.86,33.99],[-86.83,33.86],[-86.83,33.77],[-86.83,33.62],[-86.83,33.52],[-86.96,33.45],[-87.01,33.35],[-87.12,33.26],[-87.26,33.19],[-87.41,33.18],[-87.52,33.17]] },
      { n: "Orange Beach", lat: 30.2697, lon: -87.5868, c: US, s: "Alabama", d0: "2015-06-27", d1: "2015-06-30", lvl: "stayed", note: "Gulf Shores area", by: "drive", p: [[-87.57,33.21],[-87.63,33.0],[-87.6,32.7],[-87.84,32.51],[-87.8,32.3],[-87.78,31.91],[-87.89,31.51],[-87.98,31.1],[-88.04,30.7],[-87.9,30.6],[-87.68,30.4],[-87.59,30.27]] },
      { n: "New Orleans", lat: 29.9511, lon: -90.0715, c: US, s: "Louisiana", d0: "2015-07-01", d1: "2015-07-02", lvl: "stayed", by: "drive", p: [[-87.62,30.41],[-87.8,30.41],[-87.89,30.5],[-87.9,30.61],[-88.0,30.68],[-88.11,30.66],[-88.21,30.57],[-88.32,30.51],[-88.43,30.47],[-88.53,30.44],[-88.7,30.43],[-88.9,30.45],[-89.1,30.44],[-89.25,30.41],[-89.52,30.33],[-89.62,30.31],[-89.74,30.31],[-89.86,30.15],[-89.92,30.08],[-90.04,30.0]], cs: ["28059","28047","28045"] },
      { n: "Baton Rouge", lat: 30.4515, lon: -91.1871, c: US, s: "Louisiana", d0: "2015-07-03", d1: "2015-07-03", lvl: "visited", by: "drive", p: [[-90.14,29.98],[-90.28,30.01],[-90.37,30.06],[-90.51,30.11],[-90.7,30.13],[-90.88,30.17],[-90.98,30.24],[-91.03,30.35],[-91.12,30.39]] },
      { n: "College Station", lat: 30.628, lon: -96.3344, c: US, s: "Texas", d0: "2015-07-03", d1: "2015-07-03", lvl: "visited", by: "drive", p: [[-91.21,30.43],[-91.34,30.45],[-91.76,30.33],[-91.88,30.31],[-92.02,30.26],[-92.27,30.25],[-92.37,30.23],[-92.49,30.23],[-92.6,30.25],[-92.99,30.24],[-93.16,30.24],[-93.28,30.24],[-93.43,30.21],[-93.59,30.18],[-93.73,30.12],[-93.91,30.13],[-94.05,30.11],[-94.14,30.07],[-94.26,29.93],[-94.39,29.83],[-94.68,29.83],[-94.85,29.83],[-95.02,29.8],[-95.14,29.77],[-95.28,29.78],[-95.38,29.81],[-95.57,29.88],[-95.69,29.98],[-95.92,30.06],[-96.06,30.13],[-96.05,30.22],[-96.08,30.38],[-96.17,30.47],[-96.29,30.59]] },
      { n: "Austin", lat: 30.2672, lon: -97.7431, c: US, s: "Texas", d0: "2015-07-03", d1: "2015-07-03", lvl: "stayed", by: "drive", p: [[-96.43,30.6],[-96.56,30.56],[-96.69,30.53],[-96.79,30.41],[-96.87,30.35],[-96.97,30.28],[-97.03,30.18],[-97.14,30.21],[-97.25,30.29],[-97.37,30.34],[-97.56,30.35],[-97.67,30.32]] },
      { n: "Lubbock", lat: 33.5779, lon: -101.8552, c: US, s: "Texas", d0: "2015-07-04", d1: "2015-07-04", lvl: "passed", by: "drive", p: [[-97.76,30.29],[-97.76,30.41],[-97.83,30.52],[-97.86,30.62],[-97.88,30.78],[-97.92,30.88],[-98.02,30.94],[-98.13,31.03],[-98.25,31.11],[-98.34,31.16],[-98.42,31.24],[-98.49,31.32],[-98.55,31.4],[-98.58,31.51],[-98.67,31.56],[-98.75,31.65],[-98.94,31.74],[-99.14,31.72],[-99.33,31.74],[-99.41,31.82],[-99.48,31.89],[-99.58,31.99],[-99.67,32.04],[-99.74,32.13],[-99.75,32.22],[-99.76,32.31],[-99.78,32.42],[-100.12,32.49],[-100.28,32.49],[-100.38,32.46],[-100.5,32.45],[-100.64,32.5],[-100.75,32.62],[-100.86,32.69],[-100.94,32.77],[-101.01,32.86],[-101.1,32.98],[-101.28,33.12],[-101.38,33.19],[-101.55,33.36],[-101.64,33.42],[-101.78,33.52]] },
      { n: "Amarillo", lat: 35.1992, lon: -101.845, c: US, s: "Texas", d0: "2015-07-04", d1: "2015-07-04", lvl: "passed", by: "drive", p: [[-101.85,33.98],[-101.83,34.08],[-101.75,34.19],[-101.75,34.34],[-101.77,34.43],[-101.78,34.53],[-101.82,34.64],[-101.89,34.82],[-101.93,34.98],[-101.94,35.08]] },
      { n: "Albuquerque", lat: 35.0844, lon: -106.6504, c: US, s: "New Mexico", d0: "2015-07-04", d1: "2015-07-04", lvl: "stayed", by: "drive", p: [[-102.1,35.19],[-102.29,35.22],[-102.4,35.24],[-102.53,35.26],[-102.64,35.28],[-102.97,35.19],[-103.09,35.18],[-103.23,35.13],[-103.46,35.15],[-103.67,35.17],[-103.8,35.15],[-103.95,35.12],[-104.16,35.06],[-104.29,35.06],[-104.45,35.01],[-104.64,34.94],[-104.75,34.97],[-104.99,34.98],[-105.35,35.0],[-105.51,35.01],[-105.66,35.01],[-106.04,35.01],[-106.16,35.05],[-106.31,35.11],[-106.41,35.08],[-106.59,35.11]] },
      { n: "Ouray", lat: 38.0228, lon: -107.6714, c: US, s: "Colorado", d0: "2015-07-05", d1: "2015-07-07", lvl: "stayed", by: "drive", p: [[-106.65,35.08],[-106.56,35.27],[-106.63,35.37],[-106.7,35.48],[-106.79,35.54],[-106.89,35.59],[-106.93,35.7],[-106.97,35.82],[-106.99,35.92],[-106.97,36.01],[-107.12,36.07],[-107.2,36.13],[-107.34,36.18],[-107.45,36.2],[-107.59,36.23],[-107.71,36.24],[-107.78,36.32],[-107.85,36.4],[-107.97,36.55],[-108.0,36.65],[-107.98,36.77],[-107.95,36.86],[-107.88,36.94],[-107.88,37.08],[-107.85,37.19],[-107.88,37.28],[-107.84,37.41],[-107.82,37.56],[-107.81,37.65],[-107.75,37.73],[-107.67,37.81],[-107.71,37.91],[-107.65,37.99]] },
      { n: "Telluride", lat: 37.9375, lon: -107.8123, c: US, s: "Colorado", d0: "2015-07-08", d1: "2015-07-09", lvl: "stayed", by: "drive", p: [[-107.65,37.99]] },
      { n: "Four Corners", lat: 37.003, lon: -109.048, c: US, s: "Utah", d0: "2015-07-10", d1: "2015-07-10", lvl: "visited", by: "drive", p: [[-107.73,37.88],[-107.67,37.77],[-107.78,37.66],[-107.82,37.56],[-107.81,37.46],[-107.85,37.36],[-107.89,37.27],[-108.0,37.27],[-108.16,37.32],[-108.33,37.34],[-108.44,37.35],[-108.58,37.35],[-108.68,37.21],[-108.73,37.1],[-108.87,37.05],[-109.01,37.01],[-109.05,37.0]] }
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
    id: "tucson-2016", who: ["me", "sister", "mom", "dad"], name: "Tucson", year: 2016, kind: "family", status: "visited",
    note: "A few summer days in Tucson.",
    stops: [
      { n: "Tucson", lat: 32.2226, lon: -110.9747, c: US, s: "Arizona", d0: "2016-07-18", d1: "2016-07-20", lvl: "stayed" }
    ]
  },
  {
    id: "east-coast-2017", who: ["me", "sister", "mom", "dad"], name: "East Coast & New England", year: 2017, kind: "family", status: "visited", approx: true,
    note: "Philadelphia for the Fourth of July, a week in New York, the Freedom Trail in Boston, then a road trip up the coast to Maine and the White Mountains. Ballgames at Citizens Bank Park, Yankee Stadium and Fenway.",
    stops: [
      { n: "Philadelphia", lat: 39.9526, lon: -75.1652, c: US, s: "Pennsylvania", d0: "2017-07-02", d1: "2017-07-05", lvl: "stayed", note: "Independence Hall, Reading Terminal Market, the July 4 parade" },
      { n: "New York City", lat: 40.7128, lon: -74.006, c: US, s: "New York", d0: "2017-07-06", d1: "2017-07-12", lvl: "stayed", by: "train", note: "Took the train up from 30th Street. 9/11 Memorial, Ellis Island, the High Line", cs: ["34021","34023","34039","34013","34017"] },
      { n: "Boston", lat: 42.3601, lon: -71.0589, c: US, s: "Massachusetts", d0: "2017-07-13", d1: "2017-07-16", lvl: "stayed", note: "Freedom Trail, JFK Library, Fenway Park" },
      { n: "Salem", lat: 42.5195, lon: -70.8967, c: US, s: "Massachusetts", d0: "2017-07-17", d1: "2017-07-17", lvl: "visited", note: "Chestnut Street and the Witch Trials Memorial" },
      { n: "Portsmouth", lat: 43.0718, lon: -70.7626, c: US, s: "New Hampshire", d0: "2017-07-17", d1: "2017-07-17", lvl: "visited", note: "Lunch, Market Square" },
      { n: "Portland", lat: 43.6591, lon: -70.2568, c: US, s: "Maine", d0: "2017-07-17", d1: "2017-07-17", lvl: "stayed", note: "Old Orchard Beach" },
      { n: "White Mountains", lat: 44.0537, lon: -71.1284, c: US, s: "New Hampshire", d0: "2017-07-18", d1: "2017-07-18", lvl: "stayed", note: "North Conway" },
      { n: "Franconia Notch", lat: 44.142, lon: -71.6815, c: US, s: "New Hampshire", d0: "2017-07-19", d1: "2017-07-19", lvl: "visited" },
      { n: "New Haven", lat: 41.3083, lon: -72.9279, c: US, s: "Connecticut", d0: "2017-07-20", d1: "2017-07-20", lvl: "visited", cs: ["50027"] },
      { n: "Providence", lat: 41.824, lon: -71.4128, c: US, s: "Rhode Island", d0: "2017-07-20", d1: "2017-07-20", lvl: "visited" },
      { n: "Plymouth", lat: 41.9584, lon: -70.6673, c: US, s: "Massachusetts", d0: "2017-07-20", d1: "2017-07-22", lvl: "stayed" },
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
    id: "arcadia-2019", who: ["mom", "dad"], name: "Arcadia & San Bernardino", year: 2019, kind: "trip", status: "visited",
    note: "A weekend in Southern California, around Santa Anita in Arcadia.",
    stops: [
      { n: "Arcadia", lat: 34.1397, lon: -118.0353, c: US, s: "California", d0: "2019-11-01", d1: "2019-11-02", lvl: "stayed" },
      { n: "San Bernardino", lat: 34.1083, lon: -117.2898, c: US, s: "California", d0: "2019-11-02", d1: "2019-11-02", lvl: "visited" }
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
    id: "acc-2020", who: ["me", "dad"], from: "Phoenix", name: "ACC Championship", year: 2020, kind: "football", status: "visited",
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
    id: "toledo-2021", who: ["mom", "dad"], name: "Toledo & Notre Dame vs Toledo", year: 2021, kind: "football", status: "visited",
    note: "Family in Toledo, then the game at Notre Dame Stadium.",
    stops: [
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2021-09-09", d1: "2021-09-09", lvl: "stayed" },
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2021-09-10", d1: "2021-09-11", lvl: "stayed" }
    ]
  },
  {
    id: "wisconsin-2021", name: "Notre Dame vs Wisconsin", year: 2021, kind: "football", status: "visited",
    note: "Shamrock Series game at Soldier Field.",
    stops: [{ n: "Chicago", lat: 41.8781, lon: -87.6298, c: US, s: "Illinois", d0: "2021-09-25", d1: "2021-09-25", lvl: "visited" }]
  },
  {
    id: "northern-california-2021", who: ["mom", "dad"], name: "Turlock & Sausalito", year: 2021, kind: "trip", status: "visited",
    note: "Turlock in the Central Valley, then Sausalito and the bay.",
    stops: [
      { n: "Turlock", lat: 37.4947, lon: -120.8466, c: US, s: "California", d0: "2021-10-30", d1: "2021-10-30", lvl: "stayed" },
      { n: "Sausalito", lat: 37.8591, lon: -122.4853, c: US, s: "California", d0: "2021-10-31", d1: "2021-10-31", lvl: "visited" }
    ]
  },
  {
    id: "minnesota-kansas-2022", who: ["me"], name: "Spring Break: North Shore & Lawrence", year: 2022, kind: "trip", status: "visited", approx: true,
    note: "Flew Chicago to Minneapolis, drove up past Duluth to the North Shore and back, then flew to Kansas City and drove to Lawrence.",
    stops: [
      { n: "Chicago O'Hare", lat: 41.9786, lon: -87.9048, c: US, s: "Illinois", d0: "2022-03-04", d1: "2022-03-04", lvl: "passed", by: "drive" },
      { n: "Minneapolis", lat: 44.9778, lon: -93.265, c: US, s: "Minnesota", d0: "2022-03-04", d1: "2022-03-04", lvl: "stayed", by: "fly" },
      { n: "Two Harbors", lat: 47.0266, lon: -91.6707, c: US, s: "Minnesota", d0: "2022-03-05", d1: "2022-03-06", lvl: "stayed", by: "drive", p: [[-93.23,45.17],[-93.224,45.572],[-93.294,45.877],[-92.944,46.011],[-92.925,46.031],[-92.882,46.156],[-92.824,46.31],[-92.727,46.458],[-92.538,46.621],[-92.423,46.704],[-92.218,46.734],[-92.163,46.744],[-91.899,46.913]], note: "North of Duluth on Lake Superior" },
      { n: "Minneapolis", lat: 44.9778, lon: -93.265, c: US, s: "Minnesota", d0: "2022-03-07", d1: "2022-03-07", lvl: "passed", by: "drive", p: [[-92.163,46.744],[-92.218,46.734],[-92.423,46.704],[-92.538,46.621],[-92.727,46.458],[-92.824,46.31],[-92.882,46.156],[-92.925,46.031],[-92.944,46.011],[-93.294,45.877],[-93.224,45.572],[-93.23,45.17]] },
      { n: "Lawrence", lat: 38.9717, lon: -95.2353, c: US, s: "Kansas", d0: "2022-03-07", d1: "2022-03-09", lvl: "stayed", by: "fly", p: [[-94.7139,39.2976],[-94.749,39.239],[-94.763,39.209],[-94.816,39.169],[-94.82,39.129],[-94.813,39.116],[-94.807,39.103],[-94.864,39.101],[-94.95,39.084],[-95.077,39.05],[-95.183,38.996]], cs: ["29165"] }
    ]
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
    id: "ohio-state-2022", who: ["me", "dad"], name: "Notre Dame at Ohio State", year: 2022, kind: "football", status: "visited",
    note: "Drove from South Bend by way of Lake Wawasee for the opener at Ohio Stadium.",
    stops: [
      { n: "Syracuse", lat: 41.4278, lon: -85.7525, c: US, s: "Indiana", d0: "2022-09-02", d1: "2022-09-02", lvl: "stayed", note: "Lake Wawasee" },
      { n: "Columbus", lat: 39.9612, lon: -82.9988, c: US, s: "Ohio", d0: "2022-09-03", d1: "2022-09-04", lvl: "stayed", note: "Ohio Stadium" }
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
    id: "las-vegas-2022", who: ["me", "mom", "dad"], name: "Las Vegas & Henderson", year: 2022, kind: "trip", status: "visited",
    note: "The Strip and a few days in Henderson.",
    stops: [
      { n: "Las Vegas", lat: 36.1147, lon: -115.1728, c: US, s: "Nevada", d0: "2022-10-29", d1: "2022-10-29", lvl: "stayed" },
      { n: "Henderson", lat: 36.0395, lon: -114.9817, c: US, s: "Nevada", d0: "2022-10-30", d1: "2022-10-31", lvl: "stayed" },
      { n: "Las Vegas", lat: 36.1147, lon: -115.1728, c: US, s: "Nevada", d0: "2022-11-01", d1: "2022-11-01", lvl: "visited" }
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
    id: "usc-2022", who: ["me", "dad"], name: "Notre Dame at USC", year: 2022, kind: "football", status: "visited",
    note: "Thanksgiving weekend game at the Coliseum.",
    stops: [
      { n: "Los Angeles", lat: 34.0141, lon: -118.2879, c: US, s: "California", d0: "2022-11-26", d1: "2022-11-26", lvl: "stayed", note: "Los Angeles Memorial Coliseum" }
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
    note: "A semester in London with a trip almost every weekend. Premier League at Stamford Bridge, Craven Cottage and Old Trafford, Millwall at The Den, cricket at Lord's and the Grand National at Aintree.",
    stops: [
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-01-10", d1: "2023-01-20", lvl: "lived", note: "Flew Phoenix to Heathrow" },
      { n: "Windsor", lat: 51.4839, lon: -0.6044, c: "United Kingdom", d0: "2023-01-21", d1: "2023-01-21", lvl: "visited", note: "Windsor Castle" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-01-21", d1: "2023-01-21", lvl: "lived" },
      { n: "Canterbury", lat: 51.2802, lon: 1.0789, c: "United Kingdom", d0: "2023-01-22", d1: "2023-01-22", lvl: "visited" },
      { n: "Dover", lat: 51.1295, lon: 1.3089, c: "United Kingdom", d0: "2023-01-22", d1: "2023-01-22", lvl: "visited", note: "The White Cliffs" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-01-22", d1: "2023-01-26", lvl: "lived" },
      { n: "Edinburgh", lat: 55.9533, lon: -3.1883, c: "United Kingdom", d0: "2023-01-27", d1: "2023-01-27", lvl: "stayed" },
      { n: "Glencoe", lat: 56.6826, lon: -5.1023, c: "United Kingdom", d0: "2023-01-28", d1: "2023-01-28", lvl: "visited", note: "Highlands bus tour" },
      { n: "Loch Ness", lat: 57.1448, lon: -4.6805, c: "United Kingdom", d0: "2023-01-28", d1: "2023-01-28", lvl: "visited", note: "Boat from Fort Augustus" },
      { n: "Edinburgh", lat: 55.9533, lon: -3.1883, c: "United Kingdom", d0: "2023-01-28", d1: "2023-01-29", lvl: "stayed", note: "Arthur's Seat, the castle, a whisky tasting" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-01-30", d1: "2023-02-03", lvl: "lived" },
      { n: "Stonehenge", lat: 51.1789, lon: -1.8262, c: "United Kingdom", d0: "2023-02-04", d1: "2023-02-04", lvl: "visited" },
      { n: "Bath", lat: 51.3811, lon: -2.359, c: "United Kingdom", d0: "2023-02-04", d1: "2023-02-04", lvl: "visited", note: "The Roman Baths" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-02-04", d1: "2023-02-09", lvl: "lived" },
      { n: "Zurich", lat: 47.3769, lon: 8.5417, c: "Switzerland", d0: "2023-02-10", d1: "2023-02-10", lvl: "stayed", note: "FIFA Museum" },
      { n: "Lucerne", lat: 47.0502, lon: 8.3093, c: "Switzerland", d0: "2023-02-11", d1: "2023-02-11", lvl: "stayed", note: "Chapel Bridge, the Lion Monument" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-02-12", d1: "2023-02-16", lvl: "lived" },
      { n: "Cologne", lat: 50.9375, lon: 6.9603, c: "Germany", d0: "2023-02-17", d1: "2023-02-17", lvl: "stayed", note: "Carnival weekend, Cologne Cathedral" },
      { n: "Bonn", lat: 50.7374, lon: 7.0982, c: "Germany", d0: "2023-02-18", d1: "2023-02-18", lvl: "visited", note: "Beethoven's birthplace" },
      { n: "Cologne", lat: 50.9375, lon: 6.9603, c: "Germany", d0: "2023-02-18", d1: "2023-02-19", lvl: "stayed" },
      { n: "Brussels", lat: 50.8503, lon: 4.3517, c: "Belgium", d0: "2023-02-20", d1: "2023-02-20", lvl: "visited", note: "Train from Cologne" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-02-20", d1: "2023-02-26", lvl: "lived" },
      { n: "Oxford", lat: 51.752, lon: -1.2577, c: "United Kingdom", d0: "2023-02-27", d1: "2023-02-27", lvl: "visited" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-02-27", d1: "2023-03-02", lvl: "lived" },
      { n: "Salzburg", lat: 47.8095, lon: 13.055, c: "Austria", d0: "2023-03-03", d1: "2023-03-03", lvl: "stayed", note: "Sound of Music tour, out to St. Gilgen and Mondsee" },
      { n: "Vienna", lat: 48.2082, lon: 16.3738, c: "Austria", d0: "2023-03-04", d1: "2023-03-05", lvl: "stayed", note: "The Hofburg and the Belvedere" },
      { n: "Bratislava", lat: 48.1486, lon: 17.1077, c: "Slovakia", d0: "2023-03-06", d1: "2023-03-06", lvl: "visited", note: "Bus from Vienna" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-06", d1: "2023-03-11", lvl: "lived" },
      { n: "Athens", lat: 37.9838, lon: 23.7275, c: "Greece", d0: "2023-03-12", d1: "2023-03-14", lvl: "stayed", note: "The Acropolis and the Agora" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-15", d1: "2023-03-15", lvl: "lived" },
      { n: "Dublin", lat: 53.3498, lon: -6.2603, c: "Ireland", d0: "2023-03-16", d1: "2023-03-17", lvl: "stayed", note: "St. Patrick's Day parade" },
      { n: "Bray", lat: 53.2028, lon: -6.0983, c: "Ireland", d0: "2023-03-18", d1: "2023-03-18", lvl: "visited", note: "Cliff walk" },
      { n: "Dublin", lat: 53.3498, lon: -6.2603, c: "Ireland", d0: "2023-03-18", d1: "2023-03-19", lvl: "stayed", note: "Dublin Castle, the Book of Kells, the Guinness Storehouse" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-20", d1: "2023-03-23", lvl: "lived" },
      { n: "Maastricht", lat: 50.8514, lon: 5.691, c: "Netherlands", d0: "2023-03-24", d1: "2023-03-24", lvl: "visited", note: "Landed here, then trains to Amsterdam" },
      { n: "Amsterdam", lat: 52.3676, lon: 4.9041, c: "Netherlands", d0: "2023-03-24", d1: "2023-03-25", lvl: "stayed", note: "Canal boat, the Rijksmuseum" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-26", d1: "2023-03-30", lvl: "lived" },
      { n: "Nuremberg", lat: 49.4521, lon: 11.0767, c: "Germany", d0: "2023-03-31", d1: "2023-03-31", lvl: "visited" },
      { n: "Prague", lat: 50.0755, lon: 14.4378, c: "Czechia", d0: "2023-03-31", d1: "2023-04-01", lvl: "stayed", note: "Charles Bridge" },
      { n: "Prague", lat: 50.0755, lon: 14.4378, c: "Czechia", d0: "2023-04-02", d1: "2023-04-02", lvl: "visited" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-04-03", d1: "2023-04-06", lvl: "lived" },
      { n: "Milan", lat: 45.4642, lon: 9.19, c: "Italy", d0: "2023-04-07", d1: "2023-04-07", lvl: "visited", note: "The Duomo" },
      { n: "Florence", lat: 43.7696, lon: 11.2558, c: "Italy", d0: "2023-04-07", d1: "2023-04-07", lvl: "stayed" },
      { n: "Rome", lat: 41.9028, lon: 12.4964, c: "Italy", d0: "2023-04-08", d1: "2023-04-08", lvl: "stayed", note: "Easter weekend" },
      { n: "Vatican City", lat: 41.9022, lon: 12.4539, c: "Vatican", d0: "2023-04-09", d1: "2023-04-09", lvl: "visited", note: "Easter at St. Peter's" },
      { n: "Rome", lat: 41.9028, lon: 12.4964, c: "Italy", d0: "2023-04-09", d1: "2023-04-09", lvl: "stayed" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-04-10", d1: "2023-04-12", lvl: "lived" },
      { n: "Liverpool", lat: 53.4084, lon: -2.9916, c: "United Kingdom", d0: "2023-04-13", d1: "2023-04-13", lvl: "visited", note: "Grand National opening day at Aintree" },
      { n: "Manchester", lat: 53.4808, lon: -2.2426, c: "United Kingdom", d0: "2023-04-13", d1: "2023-04-13", lvl: "visited", note: "Old Trafford" },
      { n: "Liverpool", lat: 53.4084, lon: -2.9916, c: "United Kingdom", d0: "2023-04-13", d1: "2023-04-13", lvl: "stayed" },
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2023-04-14", d1: "2023-04-15", lvl: "stayed", note: "Picasso Museum" },
      { n: "Montserrat", lat: 41.5933, lon: 1.8376, c: "Spain", d0: "2023-04-16", d1: "2023-04-16", lvl: "visited", note: "The monastery" },
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2023-04-16", d1: "2023-04-16", lvl: "stayed" },
      { n: "Belfast", lat: 54.5973, lon: -5.9301, c: "United Kingdom", d0: "2023-04-17", d1: "2023-04-17", lvl: "visited", note: "Titanic Belfast" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-04-17", d1: "2023-04-20", lvl: "lived", note: "Millwall at The Den on the 18th, cricket at Lord's on the 20th" },
      { n: "Munich", lat: 48.1351, lon: 11.582, c: "Germany", d0: "2023-04-21", d1: "2023-04-23", lvl: "stayed", note: "Frühlingsfest, Nymphenburg Palace" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-04-24", d1: "2023-05-06", lvl: "lived", note: "The King's coronation procession on May 6" },
      { n: "Calgary", lat: 51.1139, lon: -114.0203, c: "Canada", d0: "2023-05-07", d1: "2023-05-07", lvl: "passed", note: "Layover on the way home" }
    ]
  },
  {
    id: "visit-london-2023", who: ["mom", "dad"], from: "Phoenix", name: "London, Greece & Lisbon", year: 2023, kind: "family", status: "visited",
    note: "Spring break visit during the London semester, then Athens, Santorini and Lisbon.",
    stops: [
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-11", d1: "2023-03-11", lvl: "stayed" },
      { n: "Athens", lat: 37.9838, lon: 23.7275, c: "Greece", d0: "2023-03-12", d1: "2023-03-14", lvl: "stayed" },
      { n: "Santorini", lat: 36.4167, lon: 25.4324, c: "Greece", d0: "2023-03-15", d1: "2023-03-17", lvl: "stayed" },
      { n: "Athens", lat: 37.9838, lon: 23.7275, c: "Greece", d0: "2023-03-18", d1: "2023-03-18", lvl: "stayed" },
      { n: "Lisbon", lat: 38.7223, lon: -9.1393, c: "Portugal", d0: "2023-03-19", d1: "2023-03-19", lvl: "stayed" },
      { n: "Sintra", lat: 38.7979, lon: -9.3902, c: "Portugal", d0: "2023-03-20", d1: "2023-03-20", lvl: "visited" },
      { n: "Lisbon", lat: 38.7223, lon: -9.1393, c: "Portugal", d0: "2023-03-20", d1: "2023-03-21", lvl: "stayed" },
      { n: "London", lat: 51.5072, lon: -0.1276, c: "United Kingdom", d0: "2023-03-22", d1: "2023-03-23", lvl: "stayed" }
    ]
  },
  {
    id: "road-trip-2023", who: ["me"], name: "Phoenix to Cincinnati Road Trip", year: 2023, kind: "trip", status: "visited",
    note: "A week on the road to a summer internship, through Oklahoma, Arkansas and Missouri, with a few days in Toledo and Detroit.",
    stops: [
      { n: "Amarillo", lat: 35.1872, lon: -101.8371, c: US, s: "Texas", d0: "2023-05-13", d1: "2023-05-13", lvl: "visited", by: "drive", note: "Lunch stop", p: [[-112.1,33.46],[-112.1,33.57],[-112.11,33.67],[-112.14,33.81],[-112.14,33.93],[-112.15,34.02],[-112.15,34.13],[-112.11,34.23],[-112.12,34.32],[-112.08,34.41],[-111.98,34.53],[-111.82,34.65],[-111.67,34.76],[-111.6,34.85],[-111.66,34.94],[-111.69,35.04],[-111.68,35.14],[-111.58,35.22],[-111.42,35.2],[-111.3,35.16],[-111.16,35.12],[-110.82,35.07],[-110.7,35.05],[-110.53,34.98],[-110.3,34.95],[-110.16,34.91],[-110.08,34.97],[-109.88,35.0],[-109.78,35.06],[-109.68,35.09],[-109.52,35.14],[-109.4,35.2],[-109.28,35.27],[-109.17,35.29],[-109.06,35.34],[-108.96,35.45],[-108.79,35.52],[-108.61,35.53],[-108.48,35.49],[-108.37,35.44],[-108.22,35.4],[-108.1,35.38],[-108.0,35.34],[-107.89,35.15],[-107.8,35.09],[-107.69,35.06],[-107.53,35.08],[-107.41,35.02],[-107.18,35.0],[-107.05,35.01],[-106.76,35.07],[-106.64,35.12],[-106.5,35.07],[-106.38,35.08],[-106.16,35.05],[-106.04,35.01],[-105.71,35.0],[-105.55,35.0],[-105.35,35.0],[-104.99,34.98],[-104.78,34.97],[-104.67,34.94],[-104.49,35.01],[-104.34,35.05],[-104.23,35.07],[-104.0,35.11],[-103.86,35.11],[-103.72,35.15],[-103.5,35.18],[-103.33,35.11],[-103.09,35.18],[-102.97,35.19],[-102.73,35.27],[-102.53,35.26],[-102.42,35.23],[-102.29,35.22],[-102.14,35.2],[-101.94,35.19]] },
      { n: "Oklahoma City", lat: 35.4676, lon: -97.5164, c: US, s: "Oklahoma", d0: "2023-05-13", d1: "2023-05-13", lvl: "stayed", by: "drive", p: [[-101.84,35.19],[-101.7,35.19],[-101.59,35.22],[-101.46,35.22],[-101.16,35.21],[-100.99,35.19],[-100.83,35.18],[-100.72,35.21],[-100.52,35.23],[-100.35,35.22],[-100.0,35.23],[-99.82,35.23],[-99.71,35.25],[-99.61,35.31],[-99.52,35.38],[-99.4,35.39],[-99.28,35.43],[-99.13,35.47],[-98.98,35.5],[-98.77,35.52],[-98.65,35.54],[-98.43,35.53],[-98.28,35.55],[-98.11,35.53],[-98.0,35.53],[-97.81,35.5],[-97.69,35.46],[-97.58,35.46]] },
      { n: "Fayetteville", lat: 36.0626, lon: -94.1574, c: US, s: "Arkansas", d0: "2023-05-14", d1: "2023-05-14", lvl: "visited", by: "drive", note: "University of Arkansas", p: [[-97.51,35.48],[-97.43,35.6],[-97.13,35.64],[-97.02,35.69],[-96.71,35.75],[-96.41,35.84],[-96.31,35.91],[-96.19,35.99],[-96.07,36.07],[-95.99,36.15],[-95.86,36.16],[-95.75,36.16],[-95.61,36.16],[-95.35,36.17],[-95.24,36.17],[-95.13,36.19],[-94.99,36.22],[-94.83,36.21],[-94.71,36.19],[-94.57,36.18],[-94.46,36.17],[-94.33,36.19],[-94.18,36.17]] },
      { n: "Ponca", lat: 36.0117, lon: -93.375, c: US, s: "Arkansas", d0: "2023-05-14", d1: "2023-05-14", lvl: "visited", by: "drive", note: "Hiking at Lost Valley", p: [[-94.06,36.16],[-93.94,36.17],[-93.83,36.12],[-93.71,36.11],[-93.6,36.13],[-93.49,36.15],[-93.39,36.19],[-93.3,36.29],[-93.18,36.3],[-93.1,36.23],[-93.12,36.13],[-93.16,36.04]] },
      { n: "Springfield", lat: 37.209, lon: -93.2923, c: US, s: "Missouri", d0: "2023-05-14", d1: "2023-05-14", lvl: "stayed", by: "drive", p: [[-93.19,36.01],[-93.13,36.09],[-93.12,36.2],[-93.18,36.3],[-93.22,36.41],[-93.22,36.5],[-93.22,36.62],[-93.22,36.75],[-93.21,36.84],[-93.23,36.95],[-93.23,37.04]] },
      { n: "Indianapolis", lat: 39.7684, lon: -86.1581, c: US, s: "Indiana", d0: "2023-05-15", d1: "2023-05-15", lvl: "visited", by: "drive", note: "Lunch stop", p: [[-93.24,37.24],[-93.12,37.27],[-92.97,37.3],[-92.9,37.37],[-92.83,37.53],[-92.71,37.6],[-92.58,37.73],[-92.47,37.76],[-92.32,37.78],[-92.17,37.82],[-92.02,37.87],[-91.94,37.94],[-91.81,37.94],[-91.63,38.0],[-91.53,38.04],[-91.34,38.11],[-91.19,38.2],[-91.09,38.3],[-90.97,38.37],[-90.88,38.45],[-90.73,38.49],[-90.62,38.52],[-90.49,38.54],[-90.36,38.55],[-90.2,38.63],[-90.03,38.67],[-89.92,38.72],[-89.81,38.77],[-89.63,38.79],[-89.52,38.83],[-89.34,38.88],[-89.24,38.92],[-89.11,38.98],[-88.97,38.98],[-88.58,39.1],[-88.37,39.18],[-88.22,39.23],[-88.04,39.3],[-87.9,39.36],[-87.79,39.4],[-87.55,39.43],[-87.44,39.45],[-87.3,39.43],[-87.19,39.46],[-87.03,39.47],[-86.86,39.54],[-86.65,39.57],[-86.53,39.6],[-86.33,39.68],[-86.23,39.75]] },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2023-05-15", d1: "2023-05-16", lvl: "stayed", by: "drive", p: [[-86.04,39.83],[-85.75,39.98],[-85.38,40.0],[-85.23,40.0],[-84.96,40.05],[-84.81,40.05],[-84.63,40.05],[-84.53,40.11],[-84.41,40.12],[-84.24,40.15],[-84.19,40.24],[-84.17,40.33],[-84.16,40.46],[-84.17,40.55],[-84.13,40.64],[-84.08,40.73],[-84.0,40.81],[-83.89,40.88],[-83.74,40.96],[-83.67,41.03],[-83.67,41.13],[-83.66,41.23],[-83.62,41.35],[-83.62,41.45],[-83.6,41.55],[-83.55,41.65]] },
      { n: "Ann Arbor", lat: 42.2808, lon: -83.743, c: US, s: "Michigan", d0: "2023-05-17", d1: "2023-05-17", lvl: "visited", by: "drive", note: "Michigan Stadium", p: [[-83.55,41.65],[-83.69,41.69],[-83.69,41.78],[-83.66,41.95],[-83.68,42.06],[-83.69,42.19]] },
      { n: "Detroit", lat: 42.3314, lon: -83.0458, c: US, s: "Michigan", d0: "2023-05-17", d1: "2023-05-17", lvl: "visited", by: "drive", note: "Tigers game at Comerica Park", p: [[-83.69,42.23],[-83.52,42.22],[-83.38,42.23],[-83.27,42.27],[-83.14,42.33]] },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2023-05-17", d1: "2023-05-17", lvl: "stayed", by: "drive", p: [[-83.09,42.35],[-83.26,42.19],[-83.36,42.01],[-83.53,41.74],[-83.55,41.65]] },
      { n: "Cleveland", lat: 41.4993, lon: -81.6944, c: US, s: "Ohio", d0: "2023-05-18", d1: "2023-05-18", lvl: "stayed", by: "drive", note: "Rock & Roll Hall of Fame", p: [[-83.49,41.63],[-83.46,41.53],[-83.19,41.42],[-83.05,41.39],[-82.92,41.41],[-82.81,41.44],[-82.59,41.41],[-82.45,41.38],[-82.28,41.43],[-82.02,41.51],[-81.89,41.48],[-81.75,41.48]] },
      { n: "Columbus", lat: 39.9612, lon: -82.9988, c: US, s: "Ohio", d0: "2023-05-19", d1: "2023-05-19", lvl: "visited", by: "drive", p: [[-81.69,41.47],[-81.76,41.39],[-81.81,41.29],[-81.79,41.2],[-81.84,41.12],[-81.89,41.04],[-82.07,40.97],[-82.19,40.89],[-82.39,40.8],[-82.51,40.69],[-82.6,40.58],[-82.72,40.49],[-82.82,40.43],[-82.91,40.32],[-82.93,40.19],[-82.98,40.11],[-82.98,39.98]] },
      { n: "Cincinnati", lat: 39.1031, lon: -84.512, c: US, s: "Ohio", d0: "2023-05-19", d1: "2023-05-19", lvl: "stayed", by: "drive", note: "Reds game, then moved in for the summer", p: [[-83.01,39.95],[-83.14,39.82],[-83.44,39.7],[-83.61,39.62],[-83.72,39.56],[-83.84,39.51],[-84.01,39.45],[-84.11,39.41],[-84.23,39.38],[-84.32,39.29],[-84.38,39.2],[-84.47,39.14]] }
    ]
  },
  {
    id: "cincinnati-dad-2023", who: ["dad"], name: "Cincinnati Move-In", year: 2023, kind: "family", status: "visited",
    note: "A Reds game and a weekend of errands.",
    stops: [
      { n: "Cincinnati", lat: 39.1031, lon: -84.512, c: US, s: "Ohio", d0: "2023-05-19", d1: "2023-05-20", lvl: "stayed" }
    ]
  },
  {
    id: "indy-500-2023", who: ["me"], name: "Indy 500", year: 2023, kind: "sports", status: "visited", backBy: "drive", backP: [[-86.03,39.73],[-85.73,39.52],[-85.59,39.43],[-85.48,39.37],[-85.37,39.32],[-85.24,39.31],[-84.98,39.29],[-84.86,39.28],[-84.71,39.21],[-84.6,39.19],[-84.53,39.1]],
    note: "Memorial Day weekend at the Speedway.",
    stops: [
      { n: "Indianapolis", lat: 39.7684, lon: -86.1581, c: US, s: "Indiana", d0: "2023-05-26", d1: "2023-05-28", lvl: "stayed", by: "drive", note: "Parade on Saturday, the race on Sunday", p: [[-84.53,39.1],[-84.6,39.19],[-84.71,39.21],[-84.82,39.27],[-84.97,39.28],[-85.14,39.29],[-85.37,39.32],[-85.48,39.37],[-85.59,39.43],[-85.73,39.52],[-85.97,39.68]] }
    ]
  },
  {
    id: "las-vegas-2023", who: ["me", "sister", "mom", "dad"], name: "Las Vegas", year: 2023, kind: "family", status: "visited",
    note: "Three days on the Strip.",
    stops: [
      { n: "Las Vegas", lat: 36.1699, lon: -115.1398, c: US, s: "Nevada", d0: "2023-06-14", d1: "2023-06-16", lvl: "stayed" }
    ]
  },
  {
    id: "oregon-2023", who: ["me"], name: "Corvallis Work Trip", year: 2023, kind: "trip", status: "visited",
    note: "A few days in Corvallis for a summer internship, then a night in Portland.",
    stops: [
      { n: "Corvallis", lat: 44.5646, lon: -123.262, c: US, s: "Oregon", d0: "2023-06-20", d1: "2023-06-21", lvl: "stayed" },
      { n: "Portland", lat: 45.5152, lon: -122.6784, c: US, s: "Oregon", d0: "2023-06-22", d1: "2023-06-22", lvl: "stayed" },
      { n: "Denver", lat: 39.8561, lon: -104.6737, c: US, s: "Colorado", d0: "2023-06-23", d1: "2023-06-23", lvl: "passed", note: "Layover" }
    ]
  },
  {
    id: "toledo-2023", who: ["me"], name: "Toledo Before Senior Year", year: 2023, kind: "family", status: "visited", backBy: "drive", backP: [[-83.55,41.65],[-83.64,41.59],[-83.82,41.61],[-84.03,41.6],[-84.35,41.59],[-84.59,41.62],[-84.72,41.63],[-84.86,41.66],[-84.95,41.72],[-85.21,41.76],[-85.44,41.75],[-85.59,41.75],[-85.72,41.74],[-85.99,41.73],[-86.12,41.73]],
    note: "Time with family between the internship and moving back to South Bend.",
    stops: [
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2023-08-05", d1: "2023-08-07", lvl: "stayed", by: "drive", p: [[-84.5,39.16],[-84.44,39.28],[-84.37,39.35],[-84.33,39.45],[-84.24,39.59],[-84.23,39.7],[-84.19,39.86],[-84.19,39.97],[-84.24,40.08],[-84.22,40.17],[-84.19,40.28],[-84.17,40.41],[-84.17,40.55],[-84.13,40.64],[-84.08,40.73],[-84.0,40.81],[-83.89,40.88],[-83.74,40.96],[-83.67,41.03],[-83.67,41.13],[-83.66,41.23],[-83.62,41.35],[-83.62,41.45],[-83.6,41.55],[-83.55,41.65]] },
      { n: "Mason", lat: 39.3601, lon: -84.3099, c: US, s: "Ohio", d0: "2023-08-08", d1: "2023-08-09", lvl: "stayed", by: "drive", note: "Back for the end of the internship", p: [[-83.55,41.65],[-83.6,41.55],[-83.62,41.45],[-83.62,41.35],[-83.66,41.23],[-83.67,41.13],[-83.67,41.03],[-83.74,40.96],[-83.89,40.88],[-84.0,40.81],[-84.08,40.73],[-84.13,40.64],[-84.17,40.55],[-84.16,40.46],[-84.17,40.33],[-84.19,40.24],[-84.22,40.15],[-84.23,40.01],[-84.2,39.9],[-84.19,39.78],[-84.23,39.67],[-84.31,39.53]] },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2023-08-10", d1: "2023-08-11", lvl: "stayed", by: "drive", note: "Mud Hens game", p: [[-84.33,39.45],[-84.24,39.59],[-84.23,39.7],[-84.19,39.86],[-84.19,39.97],[-84.24,40.08],[-84.22,40.17],[-84.19,40.28],[-84.17,40.41],[-84.17,40.55],[-84.13,40.64],[-84.08,40.73],[-84.0,40.81],[-83.89,40.88],[-83.74,40.96],[-83.67,41.03],[-83.67,41.13],[-83.66,41.23],[-83.62,41.35],[-83.62,41.45],[-83.6,41.55],[-83.55,41.65]] },
      { n: "Luna Pier", lat: 41.8069, lon: -83.4424, c: US, s: "Michigan", d0: "2023-08-12", d1: "2023-08-12", lvl: "visited", by: "drive", note: "Lake Erie", p: [[-83.52,41.67]] },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2023-08-12", d1: "2023-08-12", lvl: "stayed", by: "drive", p: [[-83.52,41.69]] },
      { n: "Hillsdale County lakes", lat: 41.72, lon: -84.65, c: US, s: "Michigan", d0: "2023-08-13", d1: "2023-08-13", lvl: "visited", by: "drive", note: "A day on the lake", p: [[-83.55,41.65],[-83.64,41.59],[-83.82,41.61],[-84.03,41.6],[-84.35,41.59],[-84.59,41.62]] },
      { n: "Toledo", lat: 41.6528, lon: -83.5379, c: US, s: "Ohio", d0: "2023-08-13", d1: "2023-08-13", lvl: "stayed", by: "drive", p: [[-84.59,41.62],[-84.42,41.61],[-84.12,41.59],[-83.82,41.61],[-83.66,41.59],[-83.54,41.62]] }
    ]
  },
  {
    id: "notre-dame-sept-2023", who: ["sister", "mom", "dad"], name: "Notre Dame Game Weekend", year: 2023, kind: "football", status: "visited",
    note: "A home game and a weekend on campus.",
    stops: [
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2023-09-15", d1: "2023-09-17", lvl: "stayed" }
    ]
  },
  {
    id: "duke-2023", who: ["me"], name: "Notre Dame at Duke", year: 2023, kind: "football", status: "visited",
    note: "A weekend in Chapel Hill, with the game at Wallace Wade Stadium.",
    stops: [
      { n: "Chapel Hill", lat: 35.9132, lon: -79.0558, c: US, s: "North Carolina", d0: "2023-09-29", d1: "2023-09-29", lvl: "stayed" },
      { n: "Durham", lat: 35.994, lon: -78.8986, c: US, s: "North Carolina", d0: "2023-09-30", d1: "2023-09-30", lvl: "visited", note: "Cameron Indoor Stadium and the game" },
      { n: "Chapel Hill", lat: 35.9132, lon: -79.0558, c: US, s: "North Carolina", d0: "2023-09-30", d1: "2023-09-30", lvl: "stayed" }
    ]
  },
  {
    id: "louisville-2023", who: ["me"], name: "Notre Dame at Louisville", year: 2023, kind: "football", status: "visited", backBy: "drive", backP: [[-85.75,38.26],[-85.75,38.35],[-85.78,38.53],[-85.78,38.65],[-85.82,38.76],[-85.8,38.88],[-85.83,38.97],[-85.9,39.04],[-85.95,39.14],[-85.95,39.25],[-85.94,39.34],[-86.0,39.47],[-86.07,39.6],[-86.11,39.7],[-86.03,39.8],[-86.05,39.89],[-86.16,39.94],[-86.13,40.03],[-86.13,40.44],[-86.13,40.53],[-86.13,40.76],[-86.13,40.85],[-86.22,41.05],[-86.24,41.21],[-86.28,41.31],[-86.31,41.44],[-86.25,41.62]],
    note: "Drove down with friends for the game.",
    stops: [
      { n: "Louisville", lat: 38.2527, lon: -85.7585, c: US, s: "Kentucky", d0: "2023-10-06", d1: "2023-10-07", lvl: "stayed", by: "drive", p: [[-86.25,41.62],[-86.28,41.52],[-86.28,41.37],[-86.24,41.21],[-86.22,41.12],[-86.13,40.85],[-86.13,40.76],[-86.13,40.54],[-86.13,40.44],[-86.13,40.06],[-86.16,39.96],[-86.05,39.89],[-86.03,39.8],[-86.06,39.71],[-86.07,39.6],[-86.0,39.47],[-85.94,39.38],[-85.96,39.29],[-85.96,39.2],[-85.95,39.1],[-85.84,38.99],[-85.8,38.9],[-85.82,38.79],[-85.79,38.7],[-85.78,38.53],[-85.75,38.4],[-85.75,38.27]] }
    ]
  },
  {
    id: "notre-dame-usc-2023", who: ["dad"], name: "Notre Dame vs USC", year: 2023, kind: "football", status: "visited",
    note: "Game weekend on campus.",
    stops: [
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2023-10-13", d1: "2023-10-15", lvl: "stayed" }
    ]
  },
  {
    id: "fall-break-2023", who: ["me"], name: "Nashville & the Smokies", year: 2023, kind: "trip", status: "visited", backBy: "drive", backP: [[-85.84,37.7],[-85.75,37.78],[-85.7,37.88],[-85.7,38.0],[-85.7,38.1],[-85.74,38.19],[-85.75,38.35],[-85.78,38.53],[-85.78,38.65],[-85.82,38.76],[-85.8,38.88],[-85.83,38.97],[-85.9,39.04],[-85.95,39.14],[-85.95,39.25],[-85.94,39.34],[-86.0,39.47],[-86.07,39.6],[-86.11,39.7],[-86.03,39.8],[-86.05,39.89],[-86.16,39.94],[-86.13,40.03],[-86.13,40.44],[-86.13,40.53],[-86.13,40.76],[-86.13,40.85],[-86.22,41.05],[-86.24,41.21],[-86.28,41.31],[-86.31,41.44],[-86.25,41.62]],
    note: "Fall break with friends: three nights in Nashville, then a cabin and hiking in the Smokies.",
    stops: [
      { n: "Nashville", lat: 36.1627, lon: -86.7816, c: US, s: "Tennessee", d0: "2023-10-16", d1: "2023-10-18", lvl: "stayed", by: "drive", note: "Country Music Hall of Fame, the Johnny Cash Museum, the Grand Ole Opry", p: [[-86.25,41.62],[-86.28,41.52],[-86.28,41.37],[-86.24,41.21],[-86.22,41.12],[-86.13,40.85],[-86.13,40.76],[-86.13,40.54],[-86.13,40.44],[-86.13,40.06],[-86.16,39.96],[-86.05,39.89],[-86.03,39.8],[-86.06,39.71],[-86.07,39.6],[-86.0,39.47],[-85.94,39.38],[-85.96,39.29],[-85.96,39.2],[-85.95,39.1],[-85.84,38.99],[-85.8,38.9],[-85.82,38.79],[-85.79,38.7],[-85.78,38.53],[-85.75,38.4],[-85.75,38.27],[-85.72,38.18],[-85.7,38.0],[-85.69,37.91],[-85.74,37.81],[-85.83,37.71],[-85.87,37.6],[-85.88,37.38],[-85.92,37.25],[-85.98,37.14],[-86.07,37.08],[-86.23,37.04],[-86.37,37.01],[-86.42,36.93],[-86.47,36.8],[-86.54,36.68],[-86.64,36.54],[-86.7,36.45],[-86.7,36.31],[-86.79,36.25],[-86.79,36.16]] },
      { n: "Knoxville", lat: 35.9606, lon: -83.9207, c: US, s: "Tennessee", d0: "2023-10-19", d1: "2023-10-19", lvl: "visited", by: "drive", note: "Neyland Stadium", p: [[-86.79,36.16],[-86.68,36.15],[-86.54,36.16],[-86.41,36.18],[-86.3,36.18],[-86.18,36.19],[-86.04,36.17],[-85.89,36.16],[-85.73,36.11],[-85.61,36.14],[-85.49,36.14],[-85.37,36.14],[-85.24,36.09],[-85.13,36.04],[-85.04,35.99],[-84.94,35.95],[-84.81,35.89],[-84.69,35.88],[-84.53,35.9],[-84.41,35.85],[-84.3,35.85],[-84.13,35.92],[-83.94,35.97]] },
      { n: "Gatlinburg", lat: 35.7143, lon: -83.5102, c: US, s: "Tennessee", d0: "2023-10-19", d1: "2023-10-20", lvl: "stayed", by: "drive", note: "A cabin, Anakeesta and Pigeon Forge", p: [[-83.9,35.93],[-83.8,35.89],[-83.69,35.85],[-83.57,35.87],[-83.55,35.78]] },
      { n: "Great Smoky Mountains", lat: 35.6118, lon: -83.4251, c: US, s: "Tennessee", d0: "2023-10-21", d1: "2023-10-21", lvl: "visited", by: "drive", note: "Appalachian Trail and Rainbow Falls", p: [[-83.46,35.63]] },
      { n: "Elizabethtown", lat: 37.694, lon: -85.8591, c: US, s: "Kentucky", d0: "2023-10-21", d1: "2023-10-21", lvl: "stayed", by: "drive", p: [[-83.43,35.62],[-83.53,35.66],[-83.53,35.77],[-83.57,35.87],[-83.69,35.85],[-83.8,35.89],[-83.9,35.93],[-83.98,35.99],[-84.02,36.08],[-84.09,36.17],[-84.19,36.27],[-84.23,36.36],[-84.26,36.45],[-84.12,36.57],[-84.14,36.68],[-84.18,36.81],[-84.13,36.93],[-84.1,37.05],[-84.11,37.15],[-84.28,37.15],[-84.44,37.15],[-84.58,37.1],[-84.62,37.2],[-84.66,37.35],[-84.64,37.45],[-84.65,37.54],[-84.73,37.62],[-84.93,37.65],[-85.08,37.65],[-85.24,37.69],[-85.31,37.76],[-85.42,37.8],[-85.57,37.76],[-85.74,37.72]] }
    ]
  },
  {
    id: "notre-dame-oct-2023", who: ["dad"], name: "Notre Dame vs Pitt", year: 2023, kind: "football", status: "visited",
    note: "Game weekend on campus.",
    stops: [
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2023-10-27", d1: "2023-10-29", lvl: "stayed" }
    ]
  },
  {
    id: "clemson-2023", who: ["me"], name: "Notre Dame at Clemson", year: 2023, kind: "football", status: "visited", backBy: "drive", backP: [[-82.83,34.69],[-82.73,34.73],[-82.6,34.82],[-82.45,34.83],[-82.43,34.92],[-82.42,35.02],[-82.47,35.11],[-82.43,35.23],[-82.46,35.32],[-82.53,35.41],[-82.57,35.5],[-82.58,35.59],[-82.81,35.54],[-82.92,35.54],[-83.01,35.6],[-83.03,35.69],[-83.16,35.82],[-83.19,35.93],[-83.29,35.97],[-83.39,36.03],[-83.53,36.01],[-83.69,36.0],[-83.86,36.01],[-83.98,35.99],[-84.02,36.08],[-84.09,36.17],[-84.19,36.27],[-84.23,36.36],[-84.26,36.45],[-84.12,36.57],[-84.14,36.68],[-84.18,36.81],[-84.13,36.93],[-84.1,37.05],[-84.11,37.15],[-84.22,37.23],[-84.29,37.31],[-84.34,37.45],[-84.31,37.58],[-84.33,37.74],[-84.32,37.84],[-84.38,37.92],[-84.43,38.05],[-84.51,38.11],[-84.53,38.21],[-84.56,38.32],[-84.57,38.44],[-84.6,38.55],[-84.58,38.64],[-84.61,38.76],[-84.62,38.85],[-84.63,38.96],[-84.54,39.06],[-84.55,39.15],[-84.66,39.2],[-84.82,39.27],[-84.97,39.28],[-85.14,39.29],[-85.37,39.32],[-85.48,39.37],[-85.59,39.43],[-85.73,39.52],[-85.97,39.68],[-86.03,39.8],[-86.05,39.89],[-86.16,39.94],[-86.13,40.03],[-86.13,40.44],[-86.13,40.53],[-86.13,40.76],[-86.13,40.85],[-86.22,41.05],[-86.24,41.21],[-86.28,41.31],[-86.31,41.44],[-86.25,41.62]],
    note: "A long drive down with friends for the game.",
    stops: [
      { n: "Clemson", lat: 34.6834, lon: -82.8374, c: US, s: "South Carolina", d0: "2023-11-03", d1: "2023-11-04", lvl: "stayed", by: "drive", note: "Memorial Stadium, staying at a lake house", p: [[-86.25,41.62],[-86.28,41.52],[-86.28,41.37],[-86.24,41.21],[-86.22,41.12],[-86.13,40.85],[-86.13,40.76],[-86.13,40.54],[-86.13,40.44],[-86.13,40.06],[-86.16,39.96],[-86.05,39.89],[-86.03,39.8],[-85.97,39.68],[-85.73,39.52],[-85.59,39.43],[-85.48,39.37],[-85.37,39.32],[-85.24,39.31],[-84.98,39.29],[-84.86,39.28],[-84.71,39.21],[-84.6,39.19],[-84.53,39.1],[-84.62,39.02],[-84.62,38.88],[-84.61,38.79],[-84.6,38.68],[-84.6,38.55],[-84.57,38.44],[-84.56,38.32],[-84.53,38.23],[-84.52,38.11],[-84.43,38.05],[-84.39,37.96],[-84.33,37.86],[-84.33,37.74],[-84.31,37.65],[-84.34,37.45],[-84.29,37.31],[-84.22,37.23],[-84.13,37.17],[-84.1,37.05],[-84.13,36.93],[-84.17,36.82],[-84.17,36.73],[-84.11,36.63],[-84.21,36.49],[-84.29,36.43],[-84.23,36.31],[-84.16,36.23],[-84.03,36.14],[-84.01,36.05],[-83.94,35.97],[-83.77,36.0],[-83.63,35.98],[-83.47,36.02],[-83.35,36.04],[-83.28,35.96],[-83.19,35.89],[-83.06,35.76],[-83.0,35.67],[-82.94,35.55],[-82.83,35.55],[-82.66,35.56],[-82.57,35.5],[-82.53,35.41],[-82.44,35.34],[-82.43,35.23],[-82.47,35.13],[-82.43,35.04],[-82.43,34.92],[-82.44,34.83],[-82.57,34.83],[-82.67,34.77],[-82.79,34.69]] }
    ]
  },
  {
    id: "notre-dame-nov-2023", who: ["dad"], name: "Notre Dame vs Wake Forest", year: 2023, kind: "football", status: "visited",
    note: "Senior day weekend.",
    stops: [
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2023-11-17", d1: "2023-11-19", lvl: "stayed" }
    ]
  },
  {
    id: "sedona-2023", who: ["me", "dad"], name: "Christmas in Sedona", year: 2023, kind: "family", status: "visited", backBy: "drive", backP: [[-111.67,34.76],[-111.75,34.69],[-111.91,34.56],[-112.02,34.48],[-112.11,34.37],[-112.11,34.27],[-112.15,34.13],[-112.15,34.02],[-112.14,33.93],[-112.14,33.82],[-112.11,33.67],[-112.1,33.57],[-112.1,33.46]],
    note: "Two nights of hiking in the red rocks.",
    stops: [
      { n: "Sedona", lat: 34.8697, lon: -111.761, c: US, s: "Arizona", d0: "2023-12-24", d1: "2023-12-25", lvl: "stayed", by: "drive", note: "Hiking and the lights at Tlaquepaque", p: [[-112.1,33.46],[-112.1,33.57],[-112.11,33.67],[-112.14,33.81],[-112.14,33.93],[-112.15,34.02],[-112.15,34.13],[-112.11,34.23],[-112.12,34.32],[-112.08,34.41],[-111.98,34.53],[-111.82,34.65],[-111.67,34.76]] }
    ]
  },
  {
    id: "study-abroad-barcelona-2024", who: ["sister"], from: "Phoenix", name: "Study Abroad: Barcelona", year: 2024, kind: "study", status: "visited", approx: true,
    note: "A semester in Barcelona, with a week in Milan, Lake Como and Florence when family visited. Start and end dates are approximate.",
    stops: [
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2024-01-10", d1: "2024-03-13", lvl: "lived" },
      { n: "Milan", lat: 45.4642, lon: 9.19, c: "Italy", d0: "2024-03-14", d1: "2024-03-14", lvl: "stayed" },
      { n: "Lake Como", lat: 45.987, lon: 9.2572, c: "Italy", d0: "2024-03-15", d1: "2024-03-15", lvl: "visited" },
      { n: "Milan", lat: 45.4642, lon: 9.19, c: "Italy", d0: "2024-03-15", d1: "2024-03-15", lvl: "stayed" },
      { n: "Florence", lat: 43.7696, lon: 11.2558, c: "Italy", d0: "2024-03-16", d1: "2024-03-17", lvl: "stayed" },
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2024-03-18", d1: "2024-03-18", lvl: "lived" },
      { n: "Sitges", lat: 41.237, lon: 1.8059, c: "Spain", d0: "2024-03-19", d1: "2024-03-19", lvl: "visited" },
      { n: "Barcelona", lat: 41.3851, lon: 2.1734, c: "Spain", d0: "2024-03-20", d1: "2024-05-10", lvl: "lived" }
    ]
  },
  {
    id: "barcelona-italy-2024", who: ["mom", "dad"], from: "Phoenix", name: "Barcelona & Italy", year: 2024, kind: "family", status: "visited",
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
    id: "washington-2024", who: ["me"], name: "Weekend in Washington, DC", year: 2024, kind: "education", status: "visited",
    note: "Overnight buses both ways from South Bend, with a day in the museums.",
    stops: [
      { n: "Washington", lat: 38.9072, lon: -77.0369, c: US, s: "District of Columbia", d0: "2024-01-19", d1: "2024-01-19", lvl: "stayed", note: "The Capitol, the National Gallery" },
      { n: "Washington", lat: 38.9072, lon: -77.0369, c: US, s: "District of Columbia", d0: "2024-01-20", d1: "2024-01-20", lvl: "visited", note: "The National Archives and the Smithsonian" }
    ]
  },
  {
    id: "groundhog-day-2024", who: ["me"], name: "Groundhog Day in Punxsutawney", year: 2024, kind: "trip", status: "visited", backBy: "drive", backP: [[-80.0,40.44],[-80.01,40.53],[-80.06,40.62],[-80.14,40.72],[-80.25,40.78],[-80.36,40.83],[-80.52,40.91],[-80.66,40.97],[-80.74,41.04],[-80.84,41.11],[-80.98,41.23],[-81.34,41.26],[-81.5,41.26],[-81.64,41.28],[-81.81,41.33],[-81.97,41.38],[-82.09,41.39],[-82.25,41.38],[-82.36,41.34],[-82.53,41.32],[-82.76,41.34],[-83.03,41.38],[-83.19,41.42],[-83.45,41.52],[-83.56,41.56],[-83.74,41.59],[-84.03,41.6],[-84.35,41.59],[-84.59,41.62],[-84.72,41.63],[-84.86,41.66],[-84.95,41.72],[-85.21,41.76],[-85.44,41.75],[-85.59,41.75],[-85.72,41.74],[-85.99,41.73],[-86.12,41.73]],
    note: "Up before dawn to see Phil.",
    stops: [
      { n: "Punxsutawney", lat: 40.9437, lon: -78.9709, c: US, s: "Pennsylvania", d0: "2024-02-01", d1: "2024-02-01", lvl: "stayed", by: "drive", p: [[-86.22,41.72],[-85.99,41.73],[-85.83,41.74],[-85.59,41.75],[-85.44,41.75],[-85.28,41.74],[-85.02,41.74],[-84.86,41.66],[-84.72,41.63],[-84.59,41.62],[-84.42,41.61],[-84.12,41.59],[-83.82,41.61],[-83.66,41.59],[-83.53,41.55],[-83.19,41.42],[-83.05,41.39],[-82.86,41.35],[-82.64,41.32],[-82.36,41.34],[-82.25,41.38],[-82.13,41.39],[-82.0,41.38],[-81.83,41.34],[-81.67,41.29],[-81.5,41.26],[-81.37,41.26],[-80.98,41.23],[-80.84,41.11],[-80.75,41.04],[-80.63,41.02],[-80.47,41.01],[-80.33,40.97],[-80.16,40.97],[-80.06,40.91],[-79.95,40.88],[-79.81,40.87],[-79.67,40.85],[-79.55,40.81],[-79.43,40.77],[-79.35,40.7],[-79.23,40.62],[-79.11,40.68],[-79.06,40.77],[-79.02,40.9]] },
      { n: "Punxsutawney", lat: 40.9437, lon: -78.9709, c: US, s: "Pennsylvania", d0: "2024-02-02", d1: "2024-02-02", lvl: "visited", by: "drive", note: "Groundhog Day at Gobbler's Knob: early spring", p: [[-78.96,40.95]] },
      { n: "Cresson", lat: 40.4598, lon: -78.5917, c: US, s: "Pennsylvania", d0: "2024-02-02", d1: "2024-02-02", lvl: "stayed", by: "drive", note: "And Loretto", p: [[-78.99,40.92],[-79.04,40.84],[-79.08,40.75],[-79.12,40.64],[-79.01,40.6],[-78.88,40.52],[-78.75,40.49],[-78.59,40.44]] },
      { n: "Pittsburgh", lat: 40.4406, lon: -79.9959, c: US, s: "Pennsylvania", d0: "2024-02-03", d1: "2024-02-03", lvl: "visited", by: "drive", note: "Oakmont Bakery and a Primanti Bros sandwich", p: [[-78.59,40.44],[-78.71,40.48],[-78.88,40.45],[-79.02,40.46],[-79.22,40.45],[-79.33,40.42],[-79.5,40.4],[-79.67,40.42],[-79.9,40.45]] }
    ]
  },
  {
    id: "cancun-2024", name: "Spring Break in Cancún", year: 2024, kind: "trip", status: "visited",
    note: "Drove to Skokie, flew O'Hare to Cancún, with a day trip to Chichén Itzá, a cenote and Valladolid.",
    stops: [
      { n: "Skokie", lat: 42.0324, lon: -87.7416, c: US, s: "Illinois", d0: "2024-03-08", d1: "2024-03-08", lvl: "stayed", by: "drive" },
      { n: "Cancún", lat: 21.1619, lon: -86.8515, c: "Mexico", d0: "2024-03-09", d1: "2024-03-11", lvl: "stayed" },
      { n: "Chichén Itzá", lat: 20.6843, lon: -88.5678, c: "Mexico", d0: "2024-03-12", d1: "2024-03-12", lvl: "visited" },
      { n: "Valladolid", lat: 20.6896, lon: -88.2023, c: "Mexico", d0: "2024-03-12", d1: "2024-03-12", lvl: "visited", note: "After a swim in a cenote" },
      { n: "Cancún", lat: 21.1619, lon: -86.8515, c: "Mexico", d0: "2024-03-12", d1: "2024-03-13", lvl: "stayed" },
      { n: "Skokie", lat: 42.0324, lon: -87.7416, c: US, s: "Illinois", d0: "2024-03-14", d1: "2024-03-14", lvl: "stayed", by: "fly" }
    ]
  },
  {
    id: "eclipse-2024", who: ["me"], name: "Total Solar Eclipse", year: 2024, kind: "trip", status: "visited", backBy: "drive", backP: [[-86.13,40.06],[-86.13,40.44],[-86.13,40.53],[-86.13,40.76],[-86.13,40.85],[-86.22,41.05],[-86.24,41.21],[-86.28,41.31],[-86.31,41.44],[-86.25,41.62]],
    note: "Drove down to Indiana's path of totality for the day.",
    stops: [
      { n: "Noblesville", lat: 40.0456, lon: -86.0086, c: US, s: "Indiana", d0: "2024-04-08", d1: "2024-04-08", lvl: "visited", by: "drive", note: "Totality from a park", p: [[-86.25,41.62],[-86.28,41.52],[-86.28,41.37],[-86.24,41.21],[-86.22,41.12],[-86.13,40.85],[-86.13,40.76],[-86.13,40.54],[-86.13,40.44],[-86.13,40.06]] }
    ]
  },
  {
    id: "graduation-2024", who: ["sister", "mom", "dad"], name: "Notre Dame Graduation", year: 2024, kind: "family", status: "visited",
    note: "Commencement weekend.",
    stops: [
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2024-05-17", d1: "2024-05-19", lvl: "stayed" }
    ]
  },
  {
    id: "asia-2024", name: "Solo Backpacking Asia", year: 2024, kind: "trip", status: "visited",
    note: "Two months after graduation: Vancouver, the length of Vietnam, Singapore, Bali, Thailand and Cambodia, then Seoul and Japan, and home through Honolulu. Ballgames at the Tokyo Dome and in Hiroshima.",
    stops: [
      { n: "Vancouver", lat: 49.2827, lon: -123.1207, c: "Canada", d0: "2024-05-29", d1: "2024-05-30", lvl: "stayed", note: "Stanley Park, Gastown" },
      { n: "Vancouver", lat: 49.2827, lon: -123.1207, c: "Canada", d0: "2024-05-31", d1: "2024-05-31", lvl: "visited" },
      { n: "Incheon", lat: 37.4602, lon: 126.4407, c: "South Korea", d0: "2024-06-01", d1: "2024-06-01", lvl: "passed", note: "Layover" },
      { n: "Ho Chi Minh City", lat: 10.8231, lon: 106.6297, c: "Vietnam", d0: "2024-06-01", d1: "2024-06-01", lvl: "stayed" },
      { n: "Củ Chi", lat: 11.1436, lon: 106.4633, c: "Vietnam", d0: "2024-06-02", d1: "2024-06-02", lvl: "visited", note: "The tunnels" },
      { n: "Ho Chi Minh City", lat: 10.8231, lon: 106.6297, c: "Vietnam", d0: "2024-06-02", d1: "2024-06-02", lvl: "stayed", note: "War Remnants Museum, Independence Palace" },
      { n: "Hội An", lat: 15.8801, lon: 108.338, c: "Vietnam", d0: "2024-06-03", d1: "2024-06-03", lvl: "stayed" },
      { n: "Da Nang", lat: 16.0544, lon: 108.2022, c: "Vietnam", d0: "2024-06-04", d1: "2024-06-04", lvl: "visited", note: "The Marble Mountains" },
      { n: "Hội An", lat: 15.8801, lon: 108.338, c: "Vietnam", d0: "2024-06-04", d1: "2024-06-04", lvl: "stayed", note: "Cooking class" },
      { n: "Mỹ Sơn", lat: 15.7648, lon: 108.1204, c: "Vietnam", d0: "2024-06-05", d1: "2024-06-05", lvl: "visited", note: "Temple ruins" },
      { n: "Huế", lat: 16.4637, lon: 107.5909, c: "Vietnam", d0: "2024-06-05", d1: "2024-06-05", lvl: "stayed", note: "The Imperial City" },
      { n: "Phong Nha", lat: 17.5906, lon: 106.2836, c: "Vietnam", d0: "2024-06-06", d1: "2024-06-06", lvl: "stayed" },
      { n: "Phong Nha", lat: 17.5906, lon: 106.2836, c: "Vietnam", d0: "2024-06-07", d1: "2024-06-07", lvl: "visited", note: "Paradise Cave, then a sleeper bus" },
      { n: "Ninh Bình", lat: 20.2506, lon: 105.9745, c: "Vietnam", d0: "2024-06-08", d1: "2024-06-08", lvl: "stayed", note: "Bái Đính pagoda" },
      { n: "Cúc Phương", lat: 20.3167, lon: 105.6083, c: "Vietnam", d0: "2024-06-09", d1: "2024-06-09", lvl: "visited", note: "National park, then a sleeper bus" },
      { n: "Sa Pa", lat: 22.3364, lon: 103.8438, c: "Vietnam", d0: "2024-06-10", d1: "2024-06-10", lvl: "stayed", note: "Trek to a homestay" },
      { n: "Hanoi", lat: 21.0278, lon: 105.8342, c: "Vietnam", d0: "2024-06-11", d1: "2024-06-13", lvl: "stayed" },
      { n: "Singapore", lat: 1.3521, lon: 103.8198, c: "Singapore", d0: "2024-06-14", d1: "2024-06-16", lvl: "stayed", note: "Sentosa, the zoo and the Night Safari" },
      { n: "Ubud", lat: -8.5069, lon: 115.2625, c: "Indonesia", d0: "2024-06-17", d1: "2024-06-19", lvl: "stayed", note: "Rice terraces and waterfalls" },
      { n: "Mount Batur", lat: -8.2403, lon: 115.3775, c: "Indonesia", d0: "2024-06-20", d1: "2024-06-20", lvl: "visited", note: "Sunrise tour" },
      { n: "Gili Trawangan", lat: -8.3505, lon: 116.0391, c: "Indonesia", d0: "2024-06-20", d1: "2024-06-21", lvl: "stayed", note: "Snorkeling off Gili Meno" },
      { n: "Uluwatu", lat: -8.7886, lon: 115.1619, c: "Indonesia", d0: "2024-06-22", d1: "2024-06-23", lvl: "stayed" },
      { n: "Canggu", lat: -8.6478, lon: 115.1385, c: "Indonesia", d0: "2024-06-24", d1: "2024-06-25", lvl: "stayed", note: "Surf camp" },
      { n: "Bangkok", lat: 13.7563, lon: 100.5018, c: "Thailand", d0: "2024-06-26", d1: "2024-06-27", lvl: "stayed" },
      { n: "Chiang Mai", lat: 18.7883, lon: 98.9853, c: "Thailand", d0: "2024-06-28", d1: "2024-06-30", lvl: "stayed", note: "Elephant sanctuary, Doi Suthep" },
      { n: "Siem Reap", lat: 13.3633, lon: 103.8564, c: "Cambodia", d0: "2024-07-01", d1: "2024-07-03", lvl: "stayed", note: "Sunrise at Angkor Wat" },
      { n: "Bangkok", lat: 13.7563, lon: 100.5018, c: "Thailand", d0: "2024-07-04", d1: "2024-07-04", lvl: "stayed" },
      { n: "Bangkok", lat: 13.7563, lon: 100.5018, c: "Thailand", d0: "2024-07-05", d1: "2024-07-05", lvl: "visited", note: "The Grand Palace, then a night flight" },
      { n: "Seoul", lat: 37.5665, lon: 126.978, c: "South Korea", d0: "2024-07-06", d1: "2024-07-06", lvl: "stayed", note: "Gyeongbokgung Palace" },
      { n: "Paju", lat: 37.8891, lon: 126.7403, c: "South Korea", d0: "2024-07-07", d1: "2024-07-07", lvl: "visited", note: "DMZ tour" },
      { n: "Seoul", lat: 37.5665, lon: 126.978, c: "South Korea", d0: "2024-07-07", d1: "2024-07-08", lvl: "stayed" },
      { n: "Miyajima", lat: 34.296, lon: 132.3198, c: "Japan", d0: "2024-07-09", d1: "2024-07-09", lvl: "visited", note: "Ferry to the island" },
      { n: "Hiroshima", lat: 34.3853, lon: 132.4553, c: "Japan", d0: "2024-07-09", d1: "2024-07-09", lvl: "stayed", note: "Carp game at Mazda Stadium" },
      { n: "Osaka", lat: 34.6937, lon: 135.5023, c: "Japan", d0: "2024-07-10", d1: "2024-07-10", lvl: "stayed", note: "Dotonbori" },
      { n: "Nara", lat: 34.6851, lon: 135.8048, c: "Japan", d0: "2024-07-11", d1: "2024-07-11", lvl: "visited" },
      { n: "Osaka", lat: 34.6937, lon: 135.5023, c: "Japan", d0: "2024-07-11", d1: "2024-07-11", lvl: "stayed" },
      { n: "Himeji", lat: 34.8394, lon: 134.6939, c: "Japan", d0: "2024-07-12", d1: "2024-07-12", lvl: "visited", note: "The castle" },
      { n: "Kobe", lat: 34.6901, lon: 135.1955, c: "Japan", d0: "2024-07-12", d1: "2024-07-12", lvl: "visited", note: "For the beef" },
      { n: "Osaka", lat: 34.6937, lon: 135.5023, c: "Japan", d0: "2024-07-12", d1: "2024-07-12", lvl: "stayed" },
      { n: "Kyoto", lat: 35.0116, lon: 135.7681, c: "Japan", d0: "2024-07-13", d1: "2024-07-13", lvl: "stayed", note: "Fushimi Inari, Kiyomizu-dera" },
      { n: "Tokyo", lat: 35.6762, lon: 139.6503, c: "Japan", d0: "2024-07-14", d1: "2024-07-18", lvl: "stayed", note: "Shibuya, Ueno and Tokyo DisneySea" },
      { n: "Kamakura", lat: 35.3261, lon: 139.5564, c: "Japan", d0: "2024-07-19", d1: "2024-07-19", lvl: "visited" },
      { n: "Yokohama", lat: 35.4437, lon: 139.638, c: "Japan", d0: "2024-07-19", d1: "2024-07-19", lvl: "visited" },
      { n: "Tokyo", lat: 35.6762, lon: 139.6503, c: "Japan", d0: "2024-07-19", d1: "2024-07-20", lvl: "stayed", note: "Giants game at the Tokyo Dome" },
      { n: "Mishima", lat: 35.1186, lon: 138.9185, c: "Japan", d0: "2024-07-21", d1: "2024-07-21", lvl: "visited", note: "The skywalk" },
      { n: "Tokyo", lat: 35.6762, lon: 139.6503, c: "Japan", d0: "2024-07-21", d1: "2024-07-22", lvl: "stayed" },
      { n: "Honolulu", lat: 21.3069, lon: -157.8583, c: US, s: "Hawaii", d0: "2024-07-23", d1: "2024-07-23", lvl: "stayed" },
      { n: "North Shore", lat: 21.6417, lon: -158.0617, c: US, s: "Hawaii", d0: "2024-07-24", d1: "2024-07-24", lvl: "visited", note: "Shark's Cove, Waimea Bay, the Dole Plantation" },
      { n: "Honolulu", lat: 21.3069, lon: -157.8583, c: US, s: "Hawaii", d0: "2024-07-24", d1: "2024-07-24", lvl: "stayed" },
      { n: "Honolulu", lat: 21.3069, lon: -157.8583, c: US, s: "Hawaii", d0: "2024-07-25", d1: "2024-07-25", lvl: "visited", note: "Pearl Harbor, then a night flight" },
      { n: "Chicago", lat: 41.8781, lon: -87.6298, c: US, s: "Illinois", d0: "2024-07-26", d1: "2024-07-26", lvl: "visited", note: "Millennium Park before the train to South Bend" },
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2024-07-26", d1: "2024-07-26", lvl: "visited", note: "Packed the car and drove to Cincinnati" }
    ]
  },
  {
    id: "cincinnati-move-2024", who: ["mom", "dad"], name: "Moving to Cincinnati", year: 2024, kind: "family", status: "visited",
    note: "Picked up the car in South Bend and drove down for move-in weekend.",
    stops: [
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2024-07-26", d1: "2024-07-26", lvl: "visited" },
      { n: "Cincinnati", lat: 39.1031, lon: -84.512, c: US, s: "Ohio", d0: "2024-07-26", d1: "2024-07-27", lvl: "stayed", by: "drive" }
    ]
  },
  {
    id: "texas-am-2024", name: "Notre Dame at Texas A&M", year: 2024, kind: "football", status: "visited",
    note: "Season opener at Kyle Field. Flew Phoenix to Houston.",
    stops: [
      { n: "Houston", lat: 29.9902, lon: -95.3368, c: US, s: "Texas", d0: "2024-08-30", d1: "2024-08-30", lvl: "passed" },
      { n: "College Station", lat: 30.628, lon: -96.3344, c: US, s: "Texas", d0: "2024-08-30", d1: "2024-08-31", lvl: "stayed", note: "Midnight Yell, College GameDay and Kyle Field" }
    ]
  },
  {
    id: "south-bend-sept-2024", who: ["me"], name: "Back on Campus", year: 2024, kind: "trip", status: "visited", backBy: "drive", backP: [[-86.03,39.73],[-85.73,39.52],[-85.59,39.43],[-85.48,39.37],[-85.37,39.32],[-85.24,39.31],[-84.98,39.29],[-84.86,39.28],[-84.71,39.21],[-84.6,39.19],[-84.53,39.1]],
    note: "Two days of recruiting events at Notre Dame.",
    stops: [
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2024-09-16", d1: "2024-09-17", lvl: "stayed", by: "drive", p: [[-84.53,39.1],[-84.6,39.19],[-84.71,39.21],[-84.82,39.27],[-84.97,39.28],[-85.14,39.29],[-85.37,39.32],[-85.48,39.37],[-85.59,39.43],[-85.73,39.52],[-85.97,39.68],[-86.03,39.8],[-86.05,39.89],[-86.16,39.94],[-86.13,40.03],[-86.13,40.44],[-86.13,40.53],[-86.13,40.76],[-86.13,40.85],[-86.22,41.05],[-86.24,41.21],[-86.28,41.31],[-86.31,41.44],[-86.25,41.62]] },
      { n: "Indianapolis", lat: 39.7684, lon: -86.1581, c: US, s: "Indiana", d0: "2024-09-18", d1: "2024-09-18", lvl: "visited", by: "drive", p: [[-86.25,41.62],[-86.28,41.52],[-86.28,41.37],[-86.24,41.21],[-86.22,41.12],[-86.13,40.85],[-86.13,40.76],[-86.13,40.54],[-86.13,40.44],[-86.13,40.06],[-86.16,39.96],[-86.27,39.93],[-86.23,39.83]] }
    ]
  },
  {
    id: "cincinnati-visit-2024", who: ["sister", "mom", "dad"], name: "Visiting Cincinnati", year: 2024, kind: "family", status: "visited",
    note: "A weekend in Cincinnati and across the river in Newport.",
    stops: [
      { n: "Cincinnati", lat: 39.1031, lon: -84.512, c: US, s: "Ohio", d0: "2024-10-17", d1: "2024-10-19", lvl: "stayed" },
      { n: "Newport", lat: 39.0914, lon: -84.4958, c: US, s: "Kentucky", d0: "2024-10-18", d1: "2024-10-18", lvl: "visited" }
    ]
  },
  {
    id: "texans-lions-2024", who: ["dad"], name: "Lions at Texans", year: 2024, kind: "sports", status: "visited",
    note: "Sunday Night Football at NRG Stadium.",
    stops: [
      { n: "Houston", lat: 29.7174, lon: -95.4018, c: US, s: "Texas", d0: "2024-11-10", d1: "2024-11-11", lvl: "stayed" }
    ]
  },
  {
    id: "big-ten-2024", who: ["me"], name: "Big Ten Championship", year: 2024, kind: "football", status: "visited", backBy: "drive", backP: [[-86.03,39.73],[-85.73,39.52],[-85.59,39.43],[-85.48,39.37],[-85.37,39.32],[-85.24,39.31],[-84.98,39.29],[-84.86,39.28],[-84.71,39.21],[-84.6,39.19],[-84.53,39.1]],
    note: "Drove up and back for the game.",
    stops: [
      { n: "Indianapolis", lat: 39.7684, lon: -86.1581, c: US, s: "Indiana", d0: "2024-12-07", d1: "2024-12-07", lvl: "visited", by: "drive", note: "Lucas Oil Stadium", p: [[-84.53,39.1],[-84.6,39.19],[-84.71,39.21],[-84.82,39.27],[-84.97,39.28],[-85.14,39.29],[-85.37,39.32],[-85.48,39.37],[-85.59,39.43],[-85.73,39.52],[-85.97,39.68]] }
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
    id: "title-game-2025", who: ["me", "dad"], name: "National Championship", year: 2025, kind: "football", status: "visited",
    note: "Notre Dame vs Ohio State at Mercedes-Benz Stadium.",
    stops: [
      { n: "Atlanta", lat: 33.749, lon: -84.388, c: US, s: "Georgia", d0: "2025-01-18", d1: "2025-01-21", lvl: "stayed" }
    ]
  },
  {
    id: "southeast-asia-2025", who: ["sister", "mom", "dad"], from: "Phoenix", name: "Sydney, Bali, Vietnam & Singapore", year: 2025, kind: "family", status: "visited", approx: true,
    note: "Started in Sydney, then Ubud and the Gili Islands, Hanoi, Ha Long Bay and Ho Chi Minh City.",
    stops: [
      { n: "Sydney", lat: -33.8688, lon: 151.2093, c: "Australia", s: "New South Wales", d0: "2025-06-10", d1: "2025-06-14", lvl: "stayed" },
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
    id: "notre-dame-sept-2025", who: ["me", "dad"], name: "Notre Dame vs Texas A&M", year: 2025, kind: "football", status: "visited",
    note: "Game weekend at Notre Dame Stadium.",
    stops: [
      { n: "South Bend", lat: 41.6764, lon: -86.252, c: US, s: "Indiana", d0: "2025-09-13", d1: "2025-09-13", lvl: "stayed" }
    ]
  },
  {
    id: "arkansas-chiefs-2025", who: ["me", "dad"], name: "Notre Dame at Arkansas & Ravens at Chiefs", year: 2025, kind: "football", status: "visited",
    note: "Notre Dame at Razorback Stadium on Saturday, then the Ravens at Arrowhead on Sunday.",
    stops: [
      { n: "Overland Park", lat: 38.9822, lon: -94.6708, c: US, s: "Kansas", d0: "2025-09-26", d1: "2025-09-26", lvl: "stayed" },
      { n: "Fayetteville", lat: 36.0626, lon: -94.1574, c: US, s: "Arkansas", d0: "2025-09-27", d1: "2025-09-27", lvl: "stayed", note: "Razorback Stadium" },
      { n: "Kansas City", lat: 39.0489, lon: -94.4839, c: US, s: "Missouri", d0: "2025-09-28", d1: "2025-09-28", lvl: "visited", note: "Arrowhead Stadium" }
    ]
  },
  {
    id: "coronado-2025", who: ["mom", "dad"], name: "Coronado & San Diego", year: 2025, kind: "trip", status: "visited",
    note: "A few days on Coronado, with time in San Diego.",
    stops: [
      { n: "Coronado", lat: 32.6859, lon: -117.1831, c: US, s: "California", d0: "2025-09-30", d1: "2025-10-03", lvl: "stayed" }
    ]
  },
  {
    id: "mexico-city-2025", who: ["me", "sister"], from: "Phoenix", name: "Mexico City", year: 2025, kind: "family", status: "visited",
    note: "The Basilica of Guadalupe, Chapultepec Castle, Xochimilco, the Vasconcelos Library and lucha libre.",
    stops: [{ n: "Mexico City", lat: 19.4326, lon: -99.1332, c: "Mexico", d0: "2025-11-21", d1: "2025-11-26", lvl: "stayed" }]
  },
  {
    id: "dana-point-2026", who: ["me", "sister", "mom", "dad"], from: "Phoenix", name: "Dana Point", year: 2026, kind: "trip", status: "visited",
    note: "Whale watching, the Bluff Top Trail, 1000 Steps Beach and the Pirate Tower in Laguna.",
    stops: [{ n: "Dana Point", lat: 33.4672, lon: -117.6981, c: US, s: "California", d0: "2026-04-23", d1: "2026-04-25", lvl: "stayed" }]
  },
  {
    id: "yellowstone-2026", who: ["mom", "dad"], from: "Phoenix", name: "Yellowstone & Bozeman", year: 2026, kind: "family", status: "visited",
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
    id: "toronto-july-2026", from: "Phoenix", name: "Work Trip to Toronto", year: 2026, kind: "trip", status: "visited",
    note: "Red-eye through Detroit, then most of two weeks in the Toronto area.",
    stops: [
      { n: "Detroit", lat: 42.2162, lon: -83.3554, c: US, s: "Michigan", d0: "2026-07-12", d1: "2026-07-12", lvl: "passed", note: "Changed planes at DTW", by: "fly" },
      { n: "Markham", lat: 43.8561, lon: -79.337, c: "Canada", s: "Ontario", d0: "2026-07-12", d1: "2026-07-23", lvl: "stayed", by: "fly", note: "Toronto area" }
    ]
  },
  {
    id: "toronto-2026", from: "Phoenix", name: "Work Trip to Toronto, then Minneapolis", year: 2026, kind: "trip", status: "visited",
    note: "Flew to Toronto through O'Hare for work, then on to Minneapolis for a few days before flying home.",
    stops: [
      { n: "Markham", lat: 43.8561, lon: -79.337, c: "Canada", s: "Ontario", d0: "2026-08-24", d1: "2026-08-26", lvl: "stayed", by: "fly", note: "Toronto area" },
      { n: "Minneapolis", lat: 44.9778, lon: -93.265, c: US, s: "Minnesota", d0: "2026-08-27", d1: "2026-08-29", lvl: "stayed", by: "fly" }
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
    id: "grand-canyon-2026", who: ["mom", "dad"], name: "Flagstaff & the Grand Canyon", year: 2026, kind: "trip", status: "visited",
    note: "A few days in Flagstaff, then the South Rim.",
    stops: [
      { n: "Flagstaff", lat: 35.1983, lon: -111.6513, c: US, s: "Arizona", d0: "2026-09-27", d1: "2026-09-30", lvl: "stayed" },
      { n: "Grand Canyon", lat: 36.0544, lon: -112.1401, c: US, s: "Arizona", d0: "2026-10-01", d1: "2026-10-01", lvl: "visited", note: "South Rim" }
    ]
  },
  {
    id: "dallas-2026", who: ["me", "dad"], name: "Red River Showdown", year: 2026, kind: "football", status: "visited",
    note: "Texas vs Oklahoma at the Cotton Bowl, during the State Fair at Fair Park.",
    stops: [
      { n: "Dallas", lat: 32.7767, lon: -96.797, c: US, s: "Texas", d0: "2026-10-09", d1: "2026-10-11", lvl: "stayed", note: "Cotton Bowl" }
    ]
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
const COUNTY_LOG = {"01003":3,"01009":2,"01025":2,"01043":2,"01065":2,"01073":2,"01083":2,"01091":2,"01097":2,"01103":2,"01125":2,"01129":2,"04001":2,"04003":2,"04005":3,"04007":2,"04009":2,"04012":2,"04013":4,"04015":2,"04017":2,"04019":3,"04021":2,"04025":2,"04027":2,"05009":2,"05015":2,"05087":2,"05101":2,"05143":2,"06001":2,"06013":2,"06019":2,"06025":2,"06029":2,"06031":2,"06037":3,"06039":2,"06047":2,"06053":2,"06059":2,"06065":3,"06069":2,"06071":2,"06073":3,"06075":2,"06077":2,"06079":2,"06081":2,"06083":2,"06085":2,"06087":2,"06095":2,"06099":2,"06111":2,"08001":2,"08005":2,"08014":2,"08019":2,"08029":1,"08031":2,"08033":2,"08035":2,"08037":2,"08041":3,"08045":2,"08059":2,"08067":2,"08077":2,"08083":2,"08085":2,"08091":3,"08111":2,"08113":3,"08117":2,"09001":2,"09007":2,"09011":2,"11001":3,"12086":3,"12095":3,"13063":2,"13121":3,"15003":3,"17005":2,"17023":2,"17031":3,"17035":2,"17043":1,"17049":2,"17051":2,"17063":2,"17089":2,"17105":2,"17107":2,"17113":2,"17117":2,"17119":2,"17135":2,"17163":2,"17167":3,"17197":2,"18003":2,"18005":2,"18019":2,"18021":2,"18029":2,"18031":2,"18035":2,"18039":2,"18047":2,"18049":2,"18053":2,"18057":2,"18063":2,"18067":2,"18069":2,"18071":2,"18081":2,"18085":3,"18087":2,"18089":2,"18091":2,"18095":2,"18097":3,"18099":2,"18103":2,"18105":3,"18109":2,"18113":2,"18127":2,"18133":2,"18137":2,"18141":4,"18143":2,"18145":2,"18151":2,"18159":2,"18167":2,"18179":2,"18183":1,"20045":3,"20091":3,"20103":2,"20209":2,"21009":2,"21015":2,"21021":2,"21029":3,"21037":4,"21041":2,"21061":2,"21067":2,"21077":2,"21081":2,"21093":2,"21099":2,"21103":2,"21111":3,"21117":3,"21123":2,"21125":2,"21137":2,"21151":2,"21179":2,"21185":2,"21203":2,"21209":2,"21213":2,"21223":1,"21227":2,"21229":2,"21235":2,"22001":2,"22005":2,"22019":2,"22033":2,"22047":2,"22051":2,"22053":2,"22055":2,"22071":3,"22089":2,"22093":2,"22095":2,"22099":2,"22103":2,"22121":2,"23005":2,"23023":3,"23031":2,"24021":2,"24031":2,"24043":2,"25001":3,"25005":2,"25009":2,"25017":2,"25021":2,"25023":2,"25025":2,"26021":2,"26027":2,"26059":2,"26115":2,"26159":3,"26161":2,"26163":2,"27003":2,"27017":2,"27019":3,"27053":3,"27059":2,"27065":2,"27075":3,"27115":2,"27123":2,"27137":2,"28045":2,"28047":2,"28059":2,"29043":2,"29055":2,"29071":2,"29077":3,"29095":2,"29097":2,"29105":2,"29109":2,"29145":2,"29161":2,"29165":1,"29169":2,"29189":2,"29213":2,"29225":2,"29510":3,"32003":3,"33003":2,"33009":3,"33011":2,"33013":2,"33015":2,"33017":2,"33019":2,"34013":2,"34017":2,"34021":2,"34023":2,"34039":2,"35001":2,"35006":2,"35019":2,"35031":2,"35037":2,"35039":2,"35043":2,"35045":2,"35049":1,"35057":2,"36005":2,"36047":2,"36059":2,"36081":2,"36085":2,"36119":2,"37021":2,"37063":2,"37087":2,"37089":2,"37115":2,"37119":3,"37135":3,"37173":2,"37183":2,"39003":2,"39005":2,"39011":2,"39015":2,"39017":2,"39025":2,"39027":2,"39035":3,"39041":2,"39043":2,"39047":2,"39049":3,"39051":2,"39053":2,"39057":2,"39061":4,"39063":2,"39071":2,"39075":2,"39079":2,"39083":2,"39089":2,"39091":2,"39093":2,"39095":3,"39097":2,"39099":2,"39103":2,"39107":2,"39109":2,"39113":2,"39117":2,"39123":2,"39129":1,"39133":2,"39139":2,"39141":2,"39143":2,"39149":2,"39151":2,"39153":2,"39155":2,"39159":2,"39161":2,"39165":2,"39169":1,"39171":2,"39173":2,"40001":2,"40009":2,"40015":2,"40017":2,"40021":2,"40035":2,"40037":2,"40039":2,"40081":2,"40091":2,"40097":2,"40101":2,"40107":2,"40109":3,"40111":2,"40115":2,"40125":2,"40131":2,"40133":2,"40143":2,"40149":2,"41003":2,"41005":2,"41007":2,"41039":3,"41041":2,"41047":2,"41051":3,"41053":2,"41057":2,"41067":3,"41071":2,"42003":2,"42007":2,"42009":2,"42013":3,"42017":2,"42019":2,"42021":2,"42031":2,"42049":2,"42057":2,"42063":2,"42065":3,"42073":2,"42085":2,"42101":3,"42111":2,"42121":2,"42129":2,"44001":2,"44003":2,"44007":2,"44009":2,"45007":2,"45045":2,"45073":2,"45077":3,"47001":2,"47013":2,"47029":2,"47035":2,"47037":3,"47055":2,"47089":2,"47093":2,"47105":2,"47117":2,"47119":2,"47141":2,"47145":2,"47147":2,"47155":3,"47159":2,"47165":2,"47187":2,"47189":2,"48021":2,"48041":3,"48049":2,"48051":2,"48053":2,"48065":2,"48071":2,"48083":2,"48113":2,"48117":2,"48129":1,"48169":2,"48179":2,"48185":2,"48189":2,"48201":2,"48245":2,"48281":2,"48287":2,"48303":2,"48305":1,"48333":2,"48335":2,"48353":2,"48359":2,"48361":2,"48375":3,"48381":2,"48415":2,"48437":2,"48439":3,"48441":2,"48453":3,"48473":2,"48477":2,"48483":2,"48491":2,"49017":2,"49025":3,"49037":2,"50027":2,"51013":2,"51059":2,"51510":2,"51600":2,"51610":2,"51685":2,"53009":2,"53029":2,"53031":2,"53033":2,"53035":2,"53045":2,"53055":2,"53057":2,"53061":2,"53069":2,"53073":2,"54019":3,"54039":2,"54053":2,"54079":2};

/* World states and provinces marked by hand, keyed by Alt History Atlas region id (e.g. "JPN-1821"). Same levels as above. */
// Trips added with the "Add a trip" form on the site (Save to site copies them here).
const MY_TRIPS = [];

// Drives logged with the map's Edit > "Add a drive" box: routed along highways, counties passed through are counted.
const DRIVE_LOG = [];

const REGION_LOG = {};

/* Bucket-list items checked off, by list name and exact item name (see data/bucket.json). */
const BUCKET_DONE = { parks: ["Great Smoky Mountains National Park"], capitols: [], libraries: [], americana: [], stadiums: [] };
