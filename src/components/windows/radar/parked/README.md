# Parked

Parts of Radar that are built but switched off: nothing in the app imports
them. They are kept because they work and may come back, not because they
are in use. Do not wire one back in without a decision to.

- `MapView`, `CityBase`, `cityKit`, `regions`, `routeUrl`: the in-app map
  (world and city maps from OpenStreetMap) and the route link to Maps.
  Data: `src/data/cityMaps.ts`, `src/data/worldMask.ts`.
- `NetworkTab`: the people network. Data: `src/data/networkMock.ts`.
- `GalleryStrip`, `LocationStrip`, `stripPick`: the earlier horizontal
  strips for picking a region and a city, replaced by the Location list.
- `IndexTab`: the Organisations section, the standing index of who takes
  applications and how you get in (357 institutions, `src/data/artIndex.ts`).
  Parked on 2026-12-04; it was a section of the rail, loaded lazily.
  `indexMeta.ts` stays live beside the window: the calls' door chip reads it.

They still typecheck with the rest of `src`, so a change to a shared type
shows up here too.
