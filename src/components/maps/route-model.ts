export type Coordinate = { latitude: number; longitude: number }
export type RouteMapStop = Coordinate & { id: string; label: string; thumbnail?: string }

export const mapLabels = {
  ko: { fit: '경로 전체 보기', loading: '지도를 불러오는 중', failed: '지도를 불러오지 못했어요', retry: '다시 시도', empty: '표시할 위치가 없어요.', list: '경로의 장소', zoomIn: '확대', zoomOut: '축소' },
  en: { fit: 'Fit route', loading: 'Loading map', failed: 'Map unavailable', retry: 'Try again', empty: 'No locations to show.', list: 'Stops on this route', zoomIn: 'Zoom in', zoomOut: 'Zoom out' },
  ja: { fit: 'ルート全体を表示', loading: '地図を読み込み中', failed: '地図を読み込めませんでした', retry: '再試行', empty: '表示する場所がありません。', list: 'ルートの地点', zoomIn: '拡大', zoomOut: '縮小' },
}

export function valid(point: Coordinate) {
  return Number.isFinite(point.latitude) && Math.abs(point.latitude) <= 90 &&
    Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180
}

// Keep consecutive points in the closest copy of the world at the date line.
export function project(points: readonly Coordinate[], origin: number) {
  let previous = origin
  return points.map((point): [number, number] => {
    previous = point.longitude + 360 * Math.round((previous - point.longitude) / 360)
    return [point.latitude, previous]
  })
}

export type RouteGeometry = ReturnType<typeof routeGeometry>
export function routeGeometry(stops: readonly RouteMapStop[], route?: readonly Coordinate[]) {
  const points = stops.filter(valid)
  const locations = project(points, points[0]?.longitude ?? 0)
  const path = route ? project(route.filter(valid), locations[0]?.[1] ?? 0) : locations
  return { points, locations, path, bounds: route ? [...locations, ...path] : locations }
}
export type RouteStatus = 'loading' | 'ready' | 'failed'
export type RouteControls = {
  fit: () => void
  zoomBy: (step: number) => void
  update: (geometry: RouteGeometry) => void
  select: (id: string | null) => void
  remove: () => void
}
export interface RouteEngineEvents {
  choose: (id: string) => void
  status: (value: RouteStatus) => void
  zoom: (value: number) => void
}

export function markerButton(stop: RouteMapStop, index: number, className: string, choose: RouteEngineEvents['choose']) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = className
  button.textContent = String(index + 1)
  button.setAttribute('aria-label', (index + 1) + '. ' + stop.label)
  button.setAttribute('aria-pressed', 'false')
  button.dataset.testid = 'route-map-pin-select-' + index
  button.onclick = event => { event.stopPropagation(); choose(stop.id) }
  return button
}

export function geometryKey(geometry: RouteGeometry) {
  return JSON.stringify([geometry.points.map(({ id, label }) => [id, label]), geometry.locations, geometry.path])
}

export interface MapFrameOptions {
  label: string
  status: RouteStatus
  stops?: readonly RouteMapStop[]
}
