export default defineEventHandler((event) => {
  vitalsStore.clear()
  setResponseStatus(event, 204)
  return null
})
