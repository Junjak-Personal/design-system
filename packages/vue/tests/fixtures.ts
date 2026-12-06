export async function loadFixture(path: string) {
  if (path === '/ui') return (await import('./ui/Fixture.vue')).default
  if (path === '/data') return (await import('./data/Fixture.vue')).default
  return (await import('./Fixture.vue')).default
}
