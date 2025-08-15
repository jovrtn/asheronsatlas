<template>
  <div class="absolute inset-0" ref="mapEl"></div>
</template>

<script setup>
import L, {
  Map,
  TileLayer,
  Marker,
  CircleMarker,
  Polygon,
  Polyline,
  Rectangle,
  Point,
  LatLng,
  Bounds,
  Control,
  FeatureGroup,
  Canvas,
  SVGOverlay,
  CRS,
  Projection,
  Transformation,
  LatLngBounds,
} from "leaflet";
import "leaflet-svg-shape-markers";
import "leaflet.markercluster";
import "~/assets/js/leaflet-v1-polyfill.js";
applyAllPolyfills();

import { orderBy, debounce } from "lodash-es";

const { appState } = useAppState();
const {
  derethMapState,
  getPlayerLocations,
  getActiveLandblocks,
  getHousingLocations,
} = useDerethMapState();
import * as mapIcons from "@/common/mapIcons.js";
import { globalToPos, radarToPos, locToPos } from "@asherondb/ac-position";
import impassableWaterSvg from "@/assets/img/map/impassable.water.svg?raw";
import impassableSlopesSvg from "@/assets/img/map/impassable.slopes.svg?raw";
import { useRoute, useRouter } from "vue-router";
// import settlementRegions from "@/assets/settlement-regions.json";
import lootTiers from "@/assets/loottiers.geo.json";
// import regionCells from "@/assets/region-cells.json";

import {
  DERETH_MAP_TILE_SIZE,
  DERETH_MAP_MAX_ZOOM,
  DERETH_MAP_MIN_ZOOM,
  GLOBAL_COORDS_MAX,
  GLOBAL_COORDS_MIN,
  CDN_ASSETS_URL,
  CELL_LENGTH,
  DERETH_MAP_TILES_URL,
} from "@/common/constants.js";

let map;
const route = useRoute();
const router = useRouter();

const mapEl = useTemplateRef("mapEl");
const locationClicked = ref(false);
const mapClicked = ref(false);
const mapMouseDown = ref(false);
const isInitialLoad = ref(true);
const isMapReady = ref(false);
const mapOrigin = ref([0, 0]);
const mapPadding = ref(4000);
const currentZoom = ref(0);
const minZoom = ref(DERETH_MAP_MIN_ZOOM);
const maxZoom = ref(DERETH_MAP_MAX_ZOOM);
const mapSize = ref(GLOBAL_COORDS_MAX);
const tileSize = ref(DERETH_MAP_TILE_SIZE);
const mapBoundingRect = ref(null);
const mapContainerSize = ref(null);
const pointerInBounds = ref(false);

const layers = reactive({
  features: {
    selectedLocation: null,
    locations: null,
    regions: null,
    labelBoundingBoxes: null,
    selectedPortalLine: null,
    landblocks: null,
    landblockHovered: null,
    landblockGrid: null,
    landblockGridFeatures: null,
    landblockCellGrid: null,
    landblockLayerTest: null,
    landblocksActive: null,
    housing: null,
    cellLayerTest: null,
    route: null,
    spawns: null,
    targetedPosition: null,
  },
  lootTiers: null,
  impassable: {
    slopes: null,
    water: null,
  },
  tiles: {
    land: null,
    land_raw: null,
    objects: null,
    objects_raw: null,
    water: null,
  },
  grid: {
    landblocks: null,
    landcells: null,
  },
});

function createTileLayers() {
  // Set up tile layers

  const tileOptions = {
    bounds: mapBounds.value,
    tileSize: tileSize.value,
    errorTileUrl: DERETH_MAP_TILES_URL + "/empty/tile.png",
    tms: true,
  };

  const waterTileOptions = Object.assign(
    {
      minNativeZoom: 4,
      maxNativeZoom: 8,
      minZoom: 4,
      maxZoom: maxZoom.value,
    },
    tileOptions
  );

  layers.tiles.water = new TileLayer(
    DERETH_MAP_TILES_URL + "/land/{z}/{x}/{y}.png",
    waterTileOptions
  );

  layers.tiles.water.getTileUrl = function () {
    return `${DERETH_MAP_TILES_URL}/water/${this._getZoomForUrl()}/tile.png`;
  };

  layers.tiles.water.addTo(map);

  const landTileOptions = Object.assign(
    {
      minNativeZoom: minZoom.value,
      maxNativeZoom: 8,
      minZoom: minZoom.value,
      maxZoom: maxZoom.value,
    },
    tileOptions
  );

  layers.tiles.land = new TileLayer(
    DERETH_MAP_TILES_URL + "/land/{z}/{x}/{y}.png",
    landTileOptions
  );

  layers.tiles.land.addTo(map);

  layers.tiles.land_raw = new TileLayer(
    DERETH_MAP_TILES_URL + "/land_raw/{z}/{x}/{y}.png",
    landTileOptions
  );

  const objectTileOptions = Object.assign(
    {
      minNativeZoom: minZoom.value,
      maxNativeZoom: 8,
      minZoom: minZoom.value,
      maxZoom: maxZoom.value,
    },
    tileOptions
  );

  layers.tiles.objects = new TileLayer(
    DERETH_MAP_TILES_URL + "/objects/{z}/{x}/{y}.png",
    objectTileOptions
  );

  layers.tiles.objects_raw = new TileLayer(
    DERETH_MAP_TILES_URL + "/objects_raw/{z}/{x}/{y}.png",
    objectTileOptions
  );

  layers.tiles.objects_raw.addTo(map);
}

const renderers = reactive({
  canvasGrid: null,
  impassable: null,
});

// Computed

const mapBounds = computed(() => {
  return [
    [0, 0],
    [mapSize.value, mapSize.value],
  ];
});

const mapBoundsVisual = computed(() => {
  return [
    mapOrigin.value.map((coord) => coord - mapPadding.value),
    [mapSize.value + mapPadding.value, mapSize.value + mapPadding.value],
  ];
});

const mapCenter = computed(() => {
  return [mapSize.value / 2, mapSize.value / 2];
});

const mapCenterLatLng = computed(() => {
  return new LatLng(mapCenter.value);
});

const locationLayers = computed(() => {
  if (!isMapReady.value) return [];

  let points = derethMapState.value.locations || [];

  let pointMarkers = points.map((location) => {
    let icon = mapIcons.town;

    switch (location.properties.category) {
      case "town":
        switch (location.properties.subCategory) {
          case "aluvian":
            icon = mapIcons.townAluvian;
            break;
          case "sho":
            icon = mapIcons.townSho;
            break;
          case "gharundim":
            icon = mapIcons.townGharu;
            break;
          case "viamont":
            icon = mapIcons.townViamont;
            break;
          case "outpost":
            icon = mapIcons.outpost;
            break;
          default:
            icon = mapIcons.townAluvian;
            break;
        }
        break;
    }

    if (location.properties.category == "lifestone") {
      icon = mapIcons.lifestone;
    }

    if (location.properties.category == "bindstone") {
      icon = mapIcons.bindstone;
    }

    if (location.properties.category == "poi") {
      icon = mapIcons.poi;
    }

    if (
      location.properties.category == "vendor" ||
      location.properties.category == "npc"
    ) {
      icon = mapIcons.vendor;
    }

    if (location.properties.category == "portal") {
      icon = mapIcons.portal;
    }

    if (location.properties.category == "dungeon") {
      icon = mapIcons.dungeon;
    }

    if (location.properties.category == "house") {
      icon = mapIcons.housing;
    }

    if (location.properties.category == "settlement") {
      icon = mapIcons.housing;
    }

    // if (location.category == "settlement-region") {
    //     icon = mapIcons.housing;
    // }

    let mapCoords = location.geometry.coordinates;

    let marker = new Marker([mapCoords[0], mapCoords[1]], {
      icon: toRaw(icon),
    });

    let priority = location.properties.priority || 5;

    if (location.properties.selected) {
      priority = 10;
    }

    marker.feature = {
      properties: {
        id: location.properties.id,
        slug: location.properties.slug,
        priority: priority,
      },
    };

    // if (location.type == "town") {
    //   marker
    //     .bindTooltip(location.properties.name, {
    //       direction: "right",
    //       permanent: true,
    //       interactive: true,
    //       className: "label",
    //     })
    //     .openTooltip();
    // }

    marker.on("click", onFeatureClick);

    return marker;
  });

  return pointMarkers;
});

const locationPathRoute = computed(() => {});

// WATCHERS

function featuresToLayers(features) {
  return features.map((feature) => {
    let icon = mapIcons.town;

    switch (feature.properties.category) {
      case "town":
        switch (feature.properties.subCategory) {
          case "aluvian":
            icon = mapIcons.townAluvian;
            break;
          case "sho":
            icon = mapIcons.townSho;
            break;
          case "gharundim":
            icon = mapIcons.townGharu;
            break;
          case "viamont":
            icon = mapIcons.townViamont;
            break;
          case "outpost":
            icon = mapIcons.outpost;
            break;
          default:
            icon = mapIcons.townAluvian;
            break;
        }
        break;
    }

    if (feature.properties.category == "lifestone") {
      icon = mapIcons.lifestone;
    }

    if (feature.properties.category == "bindstone") {
      icon = mapIcons.bindstone;
    }

    if (feature.properties.category == "poi") {
      icon = mapIcons.poi;
    }

    if (
      feature.properties.category == "vendor" ||
      feature.properties.category == "npc"
    ) {
      icon = mapIcons.vendor;
    }

    if (feature.properties.category == "portal") {
      icon = mapIcons.portal;
    }

    if (feature.properties.category == "dungeon") {
      icon = mapIcons.dungeon;
    }

    if (feature.properties.category == "house") {
      icon = mapIcons.housing;
    }

    if (feature.properties.category == "settlement") {
      icon = mapIcons.housing;
    }

    // if (location.category == "settlement-region") {
    //     icon = mapIcons.housing;
    // }

    let mapCoords = feature.geometry.coordinates;

    let marker = new Marker([mapCoords[0], mapCoords[1]], {
      icon: toRaw(icon),
    });

    let priority = feature.properties.priority || 5;

    if (feature.properties.selected) {
      priority = 10;
    }

    marker.feature = {
      properties: {
        id: feature.properties.id,
        slug: feature.properties.slug,
        priority: priority,
      },
    };

    // if (location.type == "town") {
    //   marker
    //     .bindTooltip(location.properties.name, {
    //       direction: "right",
    //       permanent: true,
    //       interactive: true,
    //       className: "label",
    //     })
    //     .openTooltip();
    // }

    marker.on("click", onFeatureClick);

    return marker;
  });
}

watch(route, (newVal) => {
  console.log("index route watcher");
  console.log(newVal);

  // if (newVal.params.locationPath) {
  //   routeValidationHandler(newVal.params.locationPath);
  // }
});

watch(
  () => appState.value.isDummySidebarOpen,
  async (newVal) => {
    if (map) {
      console.log("invalidating size");

      let oldBoundingRect = mapBoundingRect.value;

      //let offsetX = offsetX * 2;

      // mapPixelOrigin.value = map.getPixelOrigin();

      let newBoundingRect = map.getContainer().getBoundingClientRect();

      // console.log("oldBoundingRect");
      // console.log(oldBoundingRect);
      // console.log("newBoundingRect");
      // console.log(newBoundingRect);

      let offsetX = newBoundingRect.left - oldBoundingRect.left;
      let offsetY = newBoundingRect.top - oldBoundingRect.top;

      ////    this.map.getContainer().getBoundingClientRect();

      const offsetWidth = newVal ? 320 : -320;

      let offset = new Point(Math.round(offsetWidth / 1), 0);

      console.log("newBoundingRect.left");
      console.log(newBoundingRect.left);

      console.log("oldBoundingRect.left");
      console.log(oldBoundingRect.left);
      let offsetTest = new Point(
        newBoundingRect.left - oldBoundingRect.left,
        0
      );

      // const newPixelOrigin = map.getPixelOrigin();
      // const offset = newPixelOrigin.subtract(oldPixelOrigin);
      // map.invalidateSize(false);

      // const zoom = map.getZoom();
      // await nextTick();
      // map.panBy(offset, {
      //   animate: false,
      // });
      // map.invalidateSize({ pan: false, animate: false });

      // map.invalidateSize();

      // this._sizeChanged = true;
      // this._lastCenter = null;

      // const oldSize = mapContainerSize.value;
      // console.log(oldSize);

      // const newSize = map.getSize(),
      //   oldCenter = oldSize.divideBy(2).round(),
      //   newCenter = newSize.divideBy(2).round(),
      //   offset = oldCenter.subtract(newCenter);

      // map._rawPanBy(offset);

      // map.fire("resize", {
      //   oldSize,
      //   newSize,
      // });

      // map._sizeChanged = true;

      // console.log(newSize);

      // mapContainerSize.value = newSize;
      // mapBoundingRect.value = newBoundingRect;

      // const newSize = map.getSize();

      // map.fire("resize", {
      //   oldSize,
      //   newSize,
      // });

      // map.invalidateSize({ pan: false });
    }
  }
);

watch(
  () => derethMapState.value.options.dereth.landblockGrid,
  async (newVal, oldVal) => {
    console.log("landblockGrid watcher");

    console.log(layers.grid.landblocks);
    if (layers.grid.landblocks) {
      handleLandblockGrid();
    }
  }
);

watch(
  () => derethMapState.value.options.dereth.layers.players,
  async (newVal, oldVal) => {
    console.log("landblockGrid watcher");

    if (layers.features.locations) {
      if (newVal) {
        layers.features.locations.addTo(map);
        await getPlayerLocations();
      } else {
        layers.features.locations.removeFrom(map);
        derethMapState.value.locations = [];
      }
    }

    if (newVal) {
    } else {
    }
    // Enable players
    //handleLandblockGrid();
  }
);

watch(
  () => derethMapState.value.options.dereth.activeLandblocks,
  async (newVal, oldVal) => {
    console.log("landblockGrid watcher");

    if (layers.features.landblocksActive) {
      if (newVal) {
        layers.features.landblocksActive.addTo(map);
        await getActiveLandblocks();
      } else {
        layers.features.landblocksActive.removeFrom(map);
        derethMapState.value.landblocksActive = [];
      }
    }
  }
);

watch(
  () => derethMapState.value.options.dereth.layers.housing,
  async (newVal, oldVal) => {
    console.log("housing toggle");
    if (layers.features.housing) {
      if (newVal) {
        layers.features.housing.addTo(map);
        await getHousingLocations();
      } else {
        layers.features.housing.clearLayers();
        layers.features.housing.removeFrom(map);
        derethMapState.value.housing = [];
      }
    }
  }
);

watch(
  () => derethMapState.value.housing,
  async (newVal, oldVal) => {
    console.log("locationLayers Watcher");
    layers.features.housing.clearLayers();
    const markers = featuresToLayers(derethMapState.value.housing);
    markers.forEach((marker) => layers.features.housing.addLayer(marker));
  }
);

watch(
  () => derethMapState.value.activeLandblocks,
  async (newVal, oldVal) => {
    console.log("active landblock water");
    if (layers.features.landblocksActive) {
      layers.features.landblocksActive.clearLayers();

      console.log(newVal);

      for (const lb of newVal) {
        const locString = `${lb.id}0000 [0 0 0] -1 0 0 0`;

        console.log(locString);
        const pos = locToPos(locString);

        const lbColors = {
          Permaload: "#030bfc",
          Dormant: "#f4fc03",
          Active: "#66FF00",
          KeepAlive: "#b434eb",
          Undef: "#808080",
        };
        const style = {
          stroke: false,
          interactive: false,
          fillColor: lbColors[lb.Status] || lbColors.Undef,
          fillOpacity: 0.7,
        };

        const lbRect = createLandblockRect(pos, style);
        layers.features.landblocksActive.addLayer(lbRect);
      }
    }
  }
);

watch(
  () => derethMapState.value.options.dereth.layers.impassableTerrain,
  async (newVal, oldVal) => {
    console.log("impassableTerrain watcher");
    toggleLayerVisibility(
      derethMapState.value.options.dereth.layers.impassableTerrain,
      [layers.impassable.water, layers.impassable.slopes]
    );
  }
);

watch(
  () => derethMapState.value.options.dereth.layers.lootTiers,
  async (newVal, oldVal) => {
    console.log("impassableTerrain watcher");
    toggleLayerVisibility(
      derethMapState.value.options.dereth.layers.lootTiers,
      [layers.lootTiers]
    );
  }
);

watch(
  () => derethMapState.value.options.dereth.layers.landscapeObjects,
  async (newVal, oldVal) => {
    console.log("impassableTerrain watcher");

    toggleLayerVisibility(
      derethMapState.value.options.dereth.layers.landscapeObjects,
      [layers.tiles.objects_raw]
    );
  }
);

watch(
  () => derethMapState.value.options.dereth.layers.developmentRegions,
  async (newVal, oldVal) => {
    console.log("impassableTerrain watcher");

    toggleLayerVisibility(
      derethMapState.value.options.dereth.layers.developmentRegions,
      [layers.tiles.land_raw]
    );
  }
);

watch(locationLayers, async (newVal, oldVal) => {
  console.log("locationLayers Watcher");
  drawLayersDebounced();
});

watch(
  () => derethMapState.value.selectedLocation,
  async (newVal, oldVal) => {
    console.log("selectedLocation watcher");

    layers.features.selectedLocation.clearLayers();

    if (newVal) {
      console.log("new selectedLocation");
      if (newVal.geometry.type == "Point") {
        if (!locationClicked.value) {
          console.log("Location is a point");
          map.panTo(newVal.geometry.coordinates);
        }

        // layers.features.selectedLocation.addLayer(poly);

        const iconSize = [10, 10];

        const latlng = new LatLng(newVal.geometry.coordinates);
        layers.features.selectedLocation.clearLayers();

        const rect = L.shapeMarker(latlng, {
          shape: "square",
          color: "#11f30f",
          fillOpacity: 0,
          opacity: 1,
          radius: Math.min.apply(Math, iconSize) / 2 + 5,
        });

        layers.features.selectedLocation.addLayer(rect);

        if (newVal.properties.category == "portal") {
          console.log(newVal.properties);

          const destLatLng = new LatLng([
            newVal.properties.destination.coordinates.global.y,
            newVal.properties.destination.coordinates.global.x,
          ]);

          let line = new Polyline([latlng, destLatLng], { color: "purple" });

          layers.features.selectedLocation.addLayer(line);
        }
      } else {
        console.log("Location is a polygon");
        const poly = L.polygon(newVal.geometry.coordinates, {
          color: "orange",
          fillColor: "orange",
          fillOpacity: 0.2,
          weight: 1,
        });

        layers.features.selectedLocation.addLayer(poly);

        const bounds = poly.getBounds();
        map.fitBounds(bounds, { noMoveStart: true });
      }

      locationClicked.value = false;
    }
  }
);

// watch(
//   () => derethMapState.value.spawnData,
//   async (newVal, oldVal) => {
//     console.log("handleSpawnData watcher");
//     if (newVal) {
//       handleSpawnData();
//     }
//   }
// );

watch(
  () => derethMapState.value.clickedPosition,
  async (newVal, oldVal) => {
    console.log("targetedPosition watcher");

    layers.features.targetedPosition.clearLayers();

    if (newVal) {
      //layers.features.targetedPosition.clearLayers();
      console.log(newVal);
      console.log("value found");
      const latLng = new LatLng([
        newVal.coordinates.global.y,
        newVal.coordinates.global.x,
      ]);

      // if (derethMapState.value.moveMapOnPathChange) {
      //   map.panTo(latLng, { noMoveStart: true });
      // }

      console.log("mapIcons");
      console.log(mapIcons.marker);

      //   let marker = L.marker(latLng, {
      //     icon: mapIcons.marker,
      //   });

      let marker = new CircleMarker(latLng, {
        color: "#11f30f",
        fillOpacity: 0,
        opacity: 1,
        radius: 10,
      });

      layers.features.targetedPosition.addLayer(marker);
    } else {
      console.log("value not found");
    }

    mapClicked.value = false;
  }
);

// METHODS

async function onFeatureClick(event) {
  derethMapState.value.clickedPosition = null;
  derethMapState.value.clickedZoom = null;

  await navigateTo({
    path: `/players/${slugifyPlayerName(event.target.feature.properties.id)}`,
    query: route.query,
  });
}

const onLocationClick = async (event) => {
  console.log("Function: onLocationClick");

  locationClicked.value = true;
  //derethMapState.value.getLocation(event.target.feature.properties.id);

  //appState.value.selectedLocation = "test";
  derethMapState.value.targetedPosition = null;
  derethMapState.value.searchResults = [];
  console.log(event);

  await navigateTo({
    path: `/players/${slugifyPlayerName(event.target.feature.properties.id)}`,
    query: route.query,
  });

  const iconSize = event.sourceTarget.options.icon.options.iconSize;
  //const locationLatLng = iconSize;
  const containerPoint = event.containerPoint;

  //   const botLeftX = containerPoint.x - iconSize[0];
  //   const botLeftY = containerPoint.y - iconSize[0];
  //   const topRightX = containerPoint.x + iconSize[1];
  //   const topRightY = containerPoint.y + iconSize[1];

  //   const botLeft = map.containerPointToLatLng(L.point([botLeftX, botLeftY]));
  //   const topRight = map.containerPointToLatLng(L.point([topRightX, topRightY]));

  //     console.log(botLeft);
  //     console.log(topRight);
  //const rect = L.rectangle([botLeft, topRight]);

  //derethMapState.value.selectedLocationId = event.target.feature.properties.id;

  //derethMapState.value.searchQuery = event.target.feature.properties.name;
};

// const drawRegions = () => {
//   console.log("DRAWING REGIONS...");

//   layers.features.regions.clearLayers();

//   console.log("cleared layers");

//   regionsData.value.forEach((region) => {
//     // console.log(region);

//     let poly = L.polygon(region.geometry.coordinates);

//     //let labelCoords = polylabel(region.coordinates, 1.0);

//     if (region.geometry.type == "MultiPolygon") {
//       // console.log('multi polys')
//       //console.log(region.coordinates.length);

//       // let max_area_polygon;
//       // let max_area = 0;

//       //let polys = region.coordinates;

//       let labelCenter;

//       let polys = region.geometry.coordinates.sort((a, b) => {
//         let polyA = turf.polygon(a);
//         let areaA = turf.area(polyA);

//         let polyB = turf.polygon(b);
//         let areaB = turf.area(polyB);

//         return areaB - areaA;
//       });

//       labelCenter = turf.centerOfMass(turf.polygon(polys[0]));

//       poly
//         .bindTooltip(region.name, {
//           direction: "center",
//           permanent: true,
//           interactive: true,
//           className: "label",
//         })
//         .openTooltip([labelCenter[0], labelCenter[1]]);
//     } else {
//       //let turfPolygon = turf.polygon(region.coordinates);
//       //labelCenter = turf.centerOfMass(turfPolygon);
//       //    labelCenter = [0,0];
//     }

//     //
//     // console.log('label coords')
//     // console.log(labelCoords);

//     layers.features.regions.addLayer(poly);
//   });
// };

const drawLayers = () => {
  console.log("DRAWING LAYERS...");

  // Create layer from data here

  const currentLayers = layers.features.locations.getLayers();

  const layersToRemove = currentLayers.filter((layer) => {
    return !locationLayers.value.some(
      (locationLayer) =>
        locationLayer.feature.properties.id === layer.feature.properties.id
    );
  });

  const layersToUpdate = currentLayers.filter((layer) =>
    locationLayers.value.some(
      (locationLayer) =>
        locationLayer.feature.properties.id === layer.feature.properties.id
    )
  );

  const layersToAdd = locationLayers.value.filter(
    (locationLayer) =>
      !currentLayers.some(
        (layer) =>
          layer.feature.properties.id === locationLayer.feature.properties.id
      )
  );

  // console.log("layersToRemove");
  // console.log(layersToRemove);

  // console.log("layersToUpdate");
  // console.log(layersToUpdate);

  // console.log("layersToAdd");
  // console.log(layersToAdd);

  // Have array of all data locations that need to appear
  // Scan currentLayers, get all layers that have IDs in the data source = layersToUpdate
  // Scan currentLayers, remove all layers with IDs that do not appear in the data source = layersToRemove
  // Scan currentLayers, for any data source IDs that do not appear in currentLayers = layersToAdd;

  //layers.features.locations.removeLayer();

  layers.features.locations.clearLayers();

  console.log("cleared layers");
  let markers = locationLayers.value;

  // Figure out layer merging here

  markers.forEach((marker) => {
    layers.features.locations.addLayer(marker);
  });
};

const drawLayersDebounced = debounce(() => {
  drawLayers();
}, 500);

const handleLandblockGrid = () => {
  console.log("handleLandblockGrid");
  if (derethMapState.value.options.dereth.landblockGrid) {
    //this.layers.landblockHovered.clearLayers();

    console.log(layers.grid.landblocks);
    layers.grid.landblocks.addTo(map);

    // Check zoom level for cells

    if (currentZoom.value >= 7) {
      layers.grid.landcells.addTo(map);
    }
  } else {
    layers.grid.landblocks.removeFrom(map);
    layers.grid.landcells.removeFrom(map);
    layers.features.landblockHovered.clearLayers();
  }
};

const initMap = () => {
  console.log("Method: initMap");

  // Set up custom projection

  const LonLatCustom = Object.assign({}, Projection.LonLat, {
    bounds: new Bounds(mapBounds.value),
  });

  const transformScaleFactor = tileSize.value / mapSize.value;

  class SimpleCustom extends CRS.Simple {
    static projection = LonLatCustom;
    static transformation = new Transformation(
      transformScaleFactor,
      0,
      -1 * transformScaleFactor,
      0
    );
    static infinite = false;
  }

  let mapOptions = {
    crs: SimpleCustom,
    minZoom: minZoom.value,
    maxZoom: maxZoom.value,
    boxZoom: false,
    zoomControl: false,
    attributionControl: false,
    maxBoundsViscosity: 0.2,
    maxBounds: mapBoundsVisual.value,
  };

  // CREATE MAP
  console.log("Creating map...");
  map = new Map(mapEl.value, mapOptions);

  console.log(map);

  // ------------------------------------------------------------------------------

  // MAP CONTROLS

  new Control.Zoom({
    position: "bottomright",
  }).addTo(map);

  // SET UP LAYERS

  // Create featureGroups for all feature layers
  for (const layer in layers.features) {
    if (layer !== "locations" || layer !== "housing") {
      layers.features[layer] = new FeatureGroup([]);
      layers.features[layer].addTo(map);
    }
  }

  layers.features.locations = L.markerClusterGroup({
    maxClusterRadius: 30,
  });
  layers.features.locations.addTo(map);

  layers.features.housing = L.markerClusterGroup({
    maxClusterRadius: 30,
  });

  layers.lootTiers = new FeatureGroup([]);

  // Set up custom panes

  map.createPane("canvasGrid");
  map.getPane("canvasGrid").style.zIndex = 550;
  renderers.canvasGrid = new Canvas({ pane: "canvasGrid", continuous: true });

  createTileLayers();

  // Set up impassable terrain layers

  const waterSvgDoc = new DOMParser().parseFromString(
    impassableWaterSvg,
    "text/html"
  );
  const waterSvgEl = waterSvgDoc.getElementsByTagName("svg")[0];
  layers.impassable.water = new SVGOverlay(waterSvgEl, mapBounds.value);

  const slopesSvgDoc = new DOMParser().parseFromString(
    impassableSlopesSvg,
    "text/html"
  );
  const slopesSvgEl = slopesSvgDoc.getElementsByTagName("svg")[0];
  layers.impassable.slopes = new SVGOverlay(slopesSvgEl, mapBounds.value);

  // Setup map event handlers
  map.on("click", onMapClick);
  map.on("moveend", onMapMoveEnd);
  map.on("movestart", onMapMoveStart);
  map.on("pointermove", onMapMouseMove);
  map.on("pointerdown", onMapMouseDown);
  map.on("pointerup", onMapMouseUp);
  map.on("zoomend", onMapZoomEnd);
  map.on("zoomstart", onMapZoomStart);
  map.on("resize", onMapResize);

  //   console.log(this.mapLocationPath);

  //   if (this.mapLocationPath) {
  //     console.log("INIT MAP: MAP LOCATION PATH FOUND!!");

  //     let radarString = `${this.mapLocationPath.coords[0]}, ${this.mapLocationPath.coords[1]}`;

  //     console.log(radarString);

  //     let mapLocationPos = ACPosition.fromRadar(radarString);
  //     let mapLocationGlobal = mapLocationPos.toGlobal();
  //     let mapLocationZoom = parseInt(this.mapLocationPath.coords[2]);

  //     this.map.setView(
  //       [mapLocationGlobal.y, mapLocationGlobal.x],
  //       mapLocationZoom
  //     );
  //   } else {
  //     //this.map.setView(this.mapCenter, 1); // TODO: Change to calced center
  //     this.map.fitBounds(this.mapBounds);
  //   }

  // Set up map view

  // let initCenter = mapCenter.value;
  // if (derethMapState.value.targetedPosition) {

  //   initCenter = targetLatLng;

  // }

  if (route.query && route.query.x && route.query.y && route.query.z) {
    const x =
      Math.sign(route.query.x) < 0
        ? `${Math.abs(route.query.x)}w`
        : `${Math.abs(route.query.x)}e`;
    const y =
      Math.sign(route.query.y) < 0
        ? `${Math.abs(route.query.y)}s`
        : `${Math.abs(route.query.y)}n`;

    const routeQueryPos = radarToPos(`${y}, ${x}`);
    const routeLatLng = new LatLng(
      routeQueryPos.coordinates.global.y,
      routeQueryPos.coordinates.global.x
    );
    map.setView(routeLatLng, route.query.z || 4);
  } else {
    map.fitBounds(mapBounds.value);
  }

  // if (derethMapState.value.locationPathRadar) {
  //   const pos = radarToPos(derethMapState.value.locationPathRadar);
  //   const latLng = new LatLng([
  //     pos.coordinates.global.y,
  //     pos.coordinates.global.x,
  //   ]);

  //   map.setView(latLng, derethMapState.value.locationPathZoom || 4);
  // } else {

  // }

  map.whenReady(onMapReady);
};

const onMapClick = async (event) => {
  console.log("Function: onMapClick");

  const clickInBounds = new LatLngBounds(mapBounds.value).contains(
    event.latlng
  );
  mapClicked.value = true;

  if (derethMapState.value.clickedPosition) {
    derethMapState.value.clickedPosition = null;
    derethMapState.value.clickedZoom = null;
  } else {
    if (clickInBounds) {
      derethMapState.value.clickedPosition = globalToPos(
        event.latlng.lng,
        event.latlng.lat
      );
      derethMapState.value.clickedZoom = map.getZoom();
    }
  }

  // if (derethMapState.value.selectedLocation) {
  //   // If location currently selected, clear it when map is clicked
  //   derethMapState.value.selectedLocation = null;
  //   derethMapState.value.targetedPosition = null;
  //   derethMapState.value.searchQuery = "";
  // } else if (
  //   derethMapState.value.targetedPosition &&
  //   !derethMapState.value.options.dereth.landblockGrid
  // ) {
  //   // ?
  //   derethMapState.value.targetedPosition = null;
  //   derethMapState.value.searchQuery = "";
  // } else {
  //   // ?
  //   if (clickInBounds) {
  //     console.log("click in bounds!");
  //     const clickedPosition = globalToPos(event.latlng.lng, event.latlng.lat);

  //     derethMapState.value.moveMapOnPathChange = false;
  //     derethMapState.value.targetedPosition = clickedPosition;
  //     derethMapState.value.targetedZoom = map.getZoom();
  //   }
  // }
};

const onMapMoveEnd = async () => {
  currentZoom.value = map.getZoom();
  const mapCenter = map.getCenter();
  console.log(currentZoom.value, "Current zoom: ");

  if (!isInitialLoad.value) {
    //await getVisibleLocations();

    // await getLocations();

    derethMapState.value.moveMapOnPathChange = false;

    const movedToPosition = globalToPos(mapCenter.lng, mapCenter.lat);

    const radarCoordString = `@${movedToPosition.coordinates.radar.formatted
      .split(", ")
      .join(",")},${map.getZoom()}Z`;

    console.log(movedToPosition);

    await navigateTo(
      {
        path: route.path,
        query: {
          x: movedToPosition.coordinates.radar.decimal[1].toFixed(2),
          y: movedToPosition.coordinates.radar.decimal[0].toFixed(2),
          z: map.getZoom(),
        },
      },
      {
        replace: true,
      }
    );
    // router.replace({
    //   name: "home",
    //   // params: {
    //   //   locationPath: [radarCoordString],
    //   // },
    //   query: {
    //     x: movedToPosition.coordinates.radar.decimal[1].toFixed(2),
    //     y: movedToPosition.coordinates.radar.decimal[0].toFixed(2),
    //     z: map.getZoom(),
    //   },
    // });
  }

  derethMapState.value.moveMapOnPathChange = true;
};

const onMapMoveStart = (event) => {
  console.log("onMapMoveStart");
  console.log(event);

  // if (derethMapState.value.targetedPosition) {
  //   derethMapState.value.targetedPosition = null;
  //   derethMapState.value.searchQuery = "";
  // }

  if (derethMapState.value.clickedPosition) {
    derethMapState.value.clickedPosition = null;
    // derethMapState.value.searchQuery = "";
  }
};

const onMapMouseDown = (event) => {
  console.log("onMapMouseDown");
  mapMouseDown.value = true;
};

const onMapMouseUp = (event) => {
  console.log("onMapMouseUp");
  mapMouseDown.value = false;
};

const onMapMouseMove = (event) => {
  // Handle drawing landblock grid hover indicators
  if (derethMapState.value.options.dereth.landblockGrid) {
    handleLandblockGridHover(event.latlng);
  }

  // Check if pointer is within the map bounds and update variable
  pointerInBounds.value = new LatLngBounds(mapBounds.value).contains(
    event.latlng
  );

  // Update hovered position
  setHoveredPosition(event.latlng);
};

const onMapZoomStart = async (event) => {
  //   derethMapState.value.targetedPosition = null;
  //   derethMapState.value.searchQuery = "";
};

const onMapZoomEnd = async (event) => {
  currentZoom.value = map.getZoom();
  //currentZoom.value = currentZoom;

  if (derethMapState.value.options.dereth.landblockGrid) {
    if (currentZoom.value >= 7) {
      layers.grid.landcells.addTo(map);
    } else {
      layers.grid.landcells.removeFrom(map);
    }
  }
};

const onMapResize = (event) => {
  console.log("Method: onMapResize");

  console.log(event);

  const offsetWidth = event.oldSize.x - event.newSize.x;

  console.log("offsetWidth");
  console.log(offsetWidth);

  let offset = new Point(Math.round(offsetWidth / 2), 0);
  if (appState.value.isDummySidebarOpen) {
  }

  map.panBy(offset, {
    animate: false,
  });

  if (appState.value.selectedLocation) {
    const coords = appState.value.selectedLocation.geometry.coordinates;
    const selectedLocLatLng = new LatLng(coords);
    const selectedLocLayerPoint = map.latLngToContainerPoint(selectedLocLatLng);

    if (selectedLocLayerPoint.x <= 10) {
      map.setView(selectedLocLatLng);
    }
  }

  // mapPixelOrigin.value = map.getPixelOrigin();

  // mapContainerSize.value = map.getSize();
};

const onMapReady = async () => {
  console.log("Method: mapReady");
  isMapReady.value = true;
  isInitialLoad.value = false;

  // Load data and show map

  renderLandblockGrid();

  lootTiers.features.forEach((feature) => {
    const poly = new Polygon(feature.geometry.coordinates, {
      fillColor: feature.properties.color,
      fillOpacity: 0.8,
      stroke: false,
    });

    layers.lootTiers.addLayer(poly);
  });

  //await getVisibleLocations();

  //   const poly = L.polygon(regionCells.geometry.coordinates, {
  //     fillColor: "orange",
  //     fillOpacity: 0.8,
  //     stroke: false,
  //   });
  //   poly.addTo(map);

  // regionCells.features.forEach((feature) => {

  // });

  // spawnTest.features.forEach((feature) => {
  //   const poly = L.polygon(feature.geometry.coordinates, { fillColor: 'orange', fillOpacity: 0.8, stroke: false });
  //   poly.addTo(map);
  // });

  //  settlementRegions.features.forEach((feature) => {
  //   const poly = L.polygon(feature.geometry.coordinates, { fillColor: 'orange', fillOpacity: 0.8, stroke: false });
  //   poly.addTo(map);
  // });

  derethMapState.value.derethMapLoaded = true;

  mapBoundingRect.value = map.getContainer().getBoundingClientRect();
  // mapPixelOrigin.value = map.getPixelOrigin();

  mapContainerSize.value = map.getSize();
};

const getVisibleLocations = async () => {
  const currentZoom = map.getZoom();
  const currentBoundsPad = map.getBounds().pad(0.25);
  const bbox = currentBoundsPad.toBBoxString();
  return await getLocations(currentZoom, bbox);
};

const onDatabaseUpdate = () => {
  console.log("Method: onMapResize");
};

const renderLandblockGrid = () => {
  console.log("Method: renderLandblockGrid");

  layers.grid.landblocks = new FeatureGroup([], {
    pane: "canvasGrid",
    interactive: false,
    renderer: renderers.canvasGrid,
  });

  console.log(layers.grid.landblocks);

  layers.grid.landcells = new FeatureGroup([], {
    pane: "canvasGrid",
    interactive: false,
    renderer: renderers.canvasGrid,
  });

  let borderBounds = [
    [0, 0],
    [mapSize.value, mapSize.value],
  ];

  let borderRect = new Rectangle(borderBounds, {
    color: "#000000",
    weight: 0.3,
    interactive: false,
    pane: "canvasGrid",
    renderer: renderers.canvasGrid,
    fillColor: "transparent",
  });

  let numBlocks = 256;

  let lbSize = mapSize.value / 255;

  let opts = {
    color: "#000000",
    weight: 0.3,
    pane: "canvasGrid",
    renderer: renderers.canvasGrid,
    interactive: false,
  };

  // L.polyline(latlngs, { color: "red" }).addTo(
  //     this.layers.grid.landblocks
  // );

  let cellSize = mapSize.value / 2040;

  let cellOpts = {
    color: "#000000",
    weight: 0.3,
    pane: "canvasGrid",
    renderer: renderers.canvasGrid,
    interactive: false,
    opacity: 0.65,
  };

  for (let i = 1; i < 2040; i++) {
    // vertical
    // // horizontal

    let dist = cellSize * i;
    let latlngsVert = [
      [0, dist],
      [GLOBAL_COORDS_MAX, dist],
    ];
    new Polyline(latlngsVert, cellOpts).addTo(layers.grid.landcells);

    let latlngsHoriz = [
      [dist, 0],
      [dist, GLOBAL_COORDS_MAX],
    ];
    new Polyline(latlngsHoriz, cellOpts).addTo(layers.grid.landcells);
  }

  for (let i = 1; i < 255; i++) {
    // vertical
    // // horizontal

    let dist = lbSize * i;
    let latlngsVert = [
      [0, dist],
      [GLOBAL_COORDS_MAX, dist],
    ];
    new Polyline(latlngsVert, opts).addTo(layers.grid.landblocks);

    let latlngsHoriz = [
      [dist, 0],
      [dist, GLOBAL_COORDS_MAX],
    ];
    new Polyline(latlngsHoriz, opts).addTo(layers.grid.landblocks);
  }

  borderRect.addTo(layers.grid.landblocks);
};

function createLandblockRect(position, style) {
  let lbSize = 255;
  let width = mapSize.value / lbSize;
  let height = mapSize.value / lbSize;

  let lbRectSW = [position.landblock.y * width, position.landblock.x * height];
  let lbRectNE = [
    position.landblock.y * width + width,
    position.landblock.x * height + height,
  ];

  let lbRectBounds = [lbRectSW, lbRectNE];

  let styleObj = style || {
    stroke: false,
    interactive: false,
    fillColor: "#fff",
    fillOpacity: 0.2,
  };
  let lbRect = new Rectangle(lbRectBounds, styleObj);

  return lbRect;
}

const createLandcellRect = (position) => {
  const cellLength = CELL_LENGTH;

  let cellRectSW = [
    position.cell.globalY * cellLength,
    position.cell.globalX * cellLength,
  ];
  let cellRectNE = [
    position.cell.globalY * cellLength + cellLength,
    position.cell.globalX * cellLength + cellLength,
  ];

  let cellRectBounds = [cellRectSW, cellRectNE];

  let cellRect = new Rectangle(cellRectBounds, {
    stroke: false,
    interactive: false,
    fillColor: "#000",
    fillOpacity: 0.2,
  });

  return cellRect;
};

function handleLandblockGridHover(latlng) {
  let position;
  try {
    position = globalToPos(latlng.lng, latlng.lat);
  } catch (error) {
    console.log(error);
  }

  let cursorInBounds = new LatLngBounds(mapBounds.value).contains(latlng);

  if (
    derethMapState.value.options.dereth.landblockGrid &&
    cursorInBounds &&
    position
  ) {
    layers.features.landblockHovered.clearLayers();

    let lbRect = createLandblockRect(position);
    let cellRect = createLandcellRect(position);

    // cellRect.bindTooltip(position.objCellIdHex, {
    //   sticky: true,
    //   direction: "right",
    //   className: "landblock-tooltip",
    // });

    //.bindTooltip('Landblock ' + lbHex, { permanent: true, direction: 'right', offset: L.point(50,0) }).openTooltip()

    layers.features.landblockHovered.addLayer(lbRect);
    layers.features.landblockHovered.addLayer(cellRect);

    // cellRect.openTooltip();
  }

  if (!cursorInBounds || !derethMapState.value.options.dereth.landblockGrid) {
    layers.features.landblockHovered.clearLayers();
  }
}

// const handleSpawnData = () => {
//   console.log("handleSpawnData");
//   const data = derethMapState.value.spawnData;

//   layers.features.spawns.clearLayers();
//   let styleObj = {
//     stroke: false,
//     interactive: false,
//     fillColor: "red",
//     fillOpacity: 0.8,
//   };

//   for (let i = 0; i < data.length; i++) {
//     const objCellId = parseInt(data[i], 16);
//     console.log(objCellId);
//     const position = new ACPosition(objCellId);
//     const lbRect = createLandblockRect(position, styleObj);

//     lbRect.addTo(layers.features.spawns);
//   }
// };

// Generic function to hide or show a layer
function toggleLayerVisibility(option, layers) {
  console.log("toggleLayerVisibility");
  console.log(option);
  if (option) {
    layers.forEach((layer) => layer.addTo(map));
  } else {
    layers.forEach((layer) => layer.removeFrom(map));
  }
}

// Set hovered Position if pointer is in bounds
function setHoveredPosition(latLng) {
  if (!latLng) return;

  derethMapState.value.hoveredPosition = pointerInBounds.value
    ? (derethMapState.value.hoveredPosition = globalToPos(
        latLng.lng,
        latLng.lat
      ))
    : null;
}

// HOOKS

onMounted(() => {
  initMap();
});
</script>

<style scoped>
#dereth-map {
}

/* #map-container {
  height: 100%;
  background: #242b4d;
} */

.map-main {
  flex: 1 1 auto;
  display: flex;
  align-items: stretch;
  flex-direction: column;
  flex-basis: 20px;
}

.map-main .controls {
  background: red;
  flex: 0 0 auto;
}

.map-pane {
  position: relative;
  flex: 1 1 auto;
  display: flex;
  flex-direction: row;

  flex-basis: 20px;

  overflow: hidden;
}

.map-panel {
  width: 100%;
  /* height: 100%; */
  flex: 1 1 auto;
  position: relative;
}

#derethmap {
  width: 100%;
  height: 100%;
  /* height: 100%; */
  background: #242b4d;
  /* background: purple; */
  /* background: transparent
        url("http://localhost:8080/assets/img/map/tiles/water/6/tile.png")
        repeat 0 0; */

  /* background-repeat: repeat;
    background-position: 0 0; */
}

.detail-panel {
  height: 100%;
  background: #131313;
  flex: 0 0 340px;
  max-width: 340px;
  width: 340px;
  padding: 0 0px 0 2px;
  min-height: 0;

  /* margin: 0px 0 0px 2px; */
}

.detail-panel .wrap {
  /* height: 100%; */
  border: 2px solid #a08557;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.detail-panel .wrap header {
  border-bottom: 2px solid #a08557;
  padding: 15px;
  font-family: "Georgia", sans-serif;
  padding-right: 60px;
  position: relative;

  line-height: 1.2;
  flex: 0 0 auto;
}

.detail-panel .wrap header .category {
  text-transform: uppercase;
  font-weight: bold;

  letter-spacing: 0.05rem;
  font-size: 0.7rem;
  color: #a08557;

  padding: 0;
  margin: 0;
  margin-bottom: 0.2rem;
}

.detail-panel .wrap header .name {
  font-size: 1.4rem;
  line-height: 1.2;
  padding: 0;
  margin: 0;

  margin-bottom: 5px;
}

.detail-panel .wrap header .coords {
  font-family: sans-serif;
  font-weight: bold;
  color: #fff;
  font-size: 0.95rem;
  margin-top: 0.2rem;
  margin-bottom: 0;
  padding: 0;
}

.detail-panel .wrap header .geocode {
  font-size: 0.95rem;
  margin: 0;

  line-height: 1.35;

  padding: 0;

  color: #a08557;
}

.detail-panel .wrap header .close {
  position: absolute;
  top: 1px;
  right: 1px;

  background: #442f18;
  color: #a08557;
  padding: 2px 5px;
  line-height: 1;
  vertical-align: middle;
  border: 1px solid #735c36;
  border-width: 0 0 1px 1px;
  cursor: pointer;
  opacity: 0.65;
  transition: opacity 0.2s linear;
}

.detail-panel .wrap header .close:hover {
  opacity: 1;
}

.detail-panel .wrap header .gameicon {
  position: absolute;
  top: 35px;
  right: 12px;
}

.detail-panel .wrap .content {
  flex: 1 1 auto;
  min-height: 0;
  padding: 15px;
  overflow: scroll;
}

.detail-card {
  position: absolute;
  bottom: 20px;
  left: 50%;
  width: 400px;
  background: #fff;

  font-size: 15px;
  font-weight: bold;

  text-shadow: 1px 1px rgba(255, 255, 255, 0.25);

  height: 75px;
  transform: translateX(-50%);
  z-index: 50000;
  padding: 8px 14px;
  border: 1px solid #272727;

  /* background: #a08557 url("@/@/@/assets/img/map-detail-card-bg.png") repeat 0 0; */
  color: #131313;

  box-shadow: 2px 2px 0 0px rgba(0, 0, 0, 0.5), inset 1px 1px 0 #d9b578;
}

.detail-card p {
  margin: 0;
  padding: 0;
}

.detail-card .link {
  color: var(--accent-color-2);
}

.detail-card .coords {
  font-size: 13px;
  font-family: sans-serif;
}

.detail-card .close {
  position: absolute;
  top: 0px;
  right: 0px;
  color: #524022;
  line-height: 1;
  padding: 7px 10px;
  vertical-align: middle;
  opacity: 0.7;
  cursor: pointer;
  transition: opacity 0.1s linear;
}

.detail-card .close:hover {
  opacity: 1;
}

.leaflet-container {
  /* background: #1d213b !important; */

  background: #242b4d;
  outline: 0;
}

.leaflet-tooltip.label {
  background: none;
  color: #fff;
  border: 0;
  box-shadow: none;
  text-shadow: -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000,
    1px 1px 0 #000;
  font-weight: bold;
  margin-left: 0;
  padding: 2px 2px 2px 0;

  font-family: var(--font-family-serif);
  font-size: 0.8rem;
}

.detail-panel {
}

.search-overlay {
  background: #000;
  flex: 0 0 340px;
  padding: 4px;

  position: absolute;
  top: 5px;
  right: 5px;

  width: 300px;
  z-index: 50000;
  color: #fff;
}

.map-options {
  background: #311614;
  padding: 14px;
  border-bottom: 2px solid #131313;
  user-select: none;
  display: flex;
  flex-direction: row;
}

.map-options label {
  cursor: pointer;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}

pre {
  color: #fff;
}

#heightmap {
  display: none;
  position: absolute;
  top: 0;
  left: 0;
}
</style>
