/** Routes of the Events area. */
export const eventPaths = {
  list: "/events",
  /** The agenda on the event's month, with the event open. */
  event: (event: { id: string; date: string }) =>
    `/events?month=${event.date.slice(0, 7)}&eventId=${event.id}`,
  create: "/events/new",
  edit: (eventId: string) => `/events/${eventId}/edit`,
  editSeries: (seriesId: string) => `/events/series/${seriesId}/edit`,
}
