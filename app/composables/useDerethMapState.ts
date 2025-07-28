import { cloneDeep } from "lodash-es";

const stateDefault = {
  searchQuery: "",
  searchTerm: "",
  platform: undefined,
  spawnData: undefined,
  locations: undefined,
  sidebarVisible: true,
  hoveredPosition: null,
  targetedReverseGeocode: null,
  targetedZoom: null,
  selectedLocation: null,
  targetedPosition: undefined,
  moveMapOnPathChange: true,
  searchIndex: undefined,
  searchResults: [],
  derethMapLoaded: false,
  locationPathRadar: null,
  locationPathZoom: null,
  locationPathObjCellId: null,
  maps: {
    dereth: {
      zoom: null,
      center: null,
    },
  },
  options: {
    window: {
      maximized: false,
    },
    dereth: {
      layers: {
        lootTiers: false,
        impassableTerrain: false,
        landscapeObjects: true,
        developmentRegions: false,
      },
      landblockGrid: false,
    },
    enableMarkers: true,
  },
  playerLocations: [],
};

export const useDerethMapState = () => {
  const derethMapState = useState("dereth-map-state", () =>
    cloneDeep(stateDefault)
  );
  stateDefault;

  const fetchPlayerLocations = async () => {
    try {
      const response = await $fetch("/api/players");
      derethMapState.value.locations = response;
    } catch {}
  };

  const getLocations = async (zoom: number, bbox) => {
    // return new Promise(async (resolve, reject) => {
    //   try {
    //     console.log("get locations");
    //     const API_BASE_URL = useRuntimeConfig().public.apiBaseUrl;
    //     const searchParams = new URLSearchParams({ zoom: zoom, bbox: bbox });
    //     let locationsResponse = await fetch(
    //       `/api/locations?${searchParams.toString()}`
    //     );
    //     const locationsData = await locationsResponse.json();
    //     this.locations = locationsData;
    //     resolve();
    //   } catch (error) {
    //     console.error(error);
    //     reject();
    //   }
    // });
    return fetchPlayerLocations();
  };

  return { derethMapState, fetchPlayerLocations, getLocations };
};
