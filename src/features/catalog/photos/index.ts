import type { Route } from "../mock-catalog";
import green from "./green.webp";
import rock from "./rock.webp";
import water from "./water.webp";

export const terrainPhotos = { green, rock, water };

export function routeCoverTerrain(route: Route) {
  if (route.editorial) return null;
  return route.id === "trail-to-quiet-plateau" ? "green" : "water";
}
