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
  clickedPosition: null,
  clickedZoom: null,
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
        players: true,
        housing: false,
      },
      activeLandblocks: false,
      landblockGrid: false,
    },
    enableMarkers: true,
  },
  playerLocations: [],
  activeLandblocks: [],
  housing: [],
};

export const useDerethMapState = () => {
  const derethMapState = useState("dereth-map-state", () =>
    cloneDeep(stateDefault)
  );

  const getPlayerLocations = async () => {
    try {
      const response = await $fetch("/api/players");
      derethMapState.value.playerLocations = response;
      derethMapState.value.locations = response;
    } catch {}
  };

  const getHousingLocations = async () => {
    try {
      const response = await $fetch("/api/housing");
      derethMapState.value.housing = response;
    } catch {}
  };

  const getActiveLandblocks = async () => {
    try {
      const response = await $fetch("/api/landblocks");
      derethMapState.value.activeLandblocks = response;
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
  };

  return {
    derethMapState,
    getLocations,
    getActiveLandblocks,
    getPlayerLocations,
    getHousingLocations,
  };
};
