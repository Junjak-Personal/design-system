import type MapboxRouteMap from './maps/MapboxRouteMap.vue'
export { default as MapboxRouteMap } from './maps/MapboxRouteMap.vue'
export type { MapboxRouteOptions } from '../../../src/components/maps/mapbox-engine'
export type { RouteMapStop } from '../../../src/components/maps/route-model'
export type MapboxRouteMapProps = InstanceType<typeof MapboxRouteMap>['$props']
