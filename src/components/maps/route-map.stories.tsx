import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo } from 'react'
import 'leaflet/dist/leaflet.css'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MapboxRouteMap, type MapboxRouteOptions } from '../../mapbox'
import { RouteMap } from '../../maps'
import { useLocale } from '../../locale'

const copy = {
  ko: { title: '우에노 산책', stops: ['우에노 공원', '시노바즈 연못', '아메요코 상점가'] },
  en: { title: 'A walk through Ueno', stops: ['Ueno Park', 'Shinobazu Pond', 'Ameyoko shopping street'] },
  ja: { title: '上野散歩', stops: ['上野公園', '不忍池', 'アメ横商店街'] },
}
const rasterStyle: NonNullable<MapboxRouteOptions['mapStyle']> = {
  version: 8,
  sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256,
    attribution: '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>' } },
  layers: [{ id: 'streets', type: 'raster', source: 'osm' }],
}

const places = [
  { id: 'park', latitude: 35.7146, longitude: 139.7730 },
  { id: 'pond', latitude: 35.7105, longitude: 139.7701 },
  { id: 'market', latitude: 35.7092, longitude: 139.7746 },
]

function Ueno({ state = 'ready' }: { state?: 'ready' | 'empty' | 'offline' }) {
  const text = copy[useLocale()]
  const stops = useMemo(() => places.map((point, index) => ({ ...point, label: text.stops[index] })), [text])
  return <article className="mx-auto grid max-w-3xl gap-4 p-2 sm:p-4">
    <h1 className="text-2xl font-semibold tracking-tight">{text.title}</h1>
    <RouteMap label={text.title} stops={state === 'empty' ? [] : stops}
      tiles={state === 'offline' ? { url: 'data:image/png;base64,AA==', attribution: null } : undefined} />
  </article>
}
export default { title: 'UI/Maps/Route Map', component: RouteMap, parameters: { controls: { disable: true } } } satisfies Meta<typeof RouteMap>
export const WalkingRoute: StoryObj = { render: () => <Ueno /> }
export const UnavailableTiles: StoryObj = { render: () => <Ueno state="offline" /> }
export const Empty: StoryObj = { render: () => <Ueno state="empty" /> }

export const MapboxGL: StoryObj = {
  render: function MapboxExample() {
    const text = copy[useLocale()]
    const stops = places.map((point, i) => ({ ...point, label: text.stops[i] }))
    return <MapboxRouteMap label={text.title} stops={stops} mapStyle={rasterStyle} />
  },
}
