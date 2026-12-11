# A+S world specification
The residence occupies x ±8, z ±6.5. Its reflecting court is centred at (-5.4,8.45). House units are architectural metres. Preserve the 44-degree opening lens, 0.045 near plane, 115 far plane, ivory #ECE7DC fog, directional key at (-14,15,10) with a 1024 shadow map and the five authored room paths in rooms.js. Construction, door and all existing finish assignments remain part of the same House scene.

Beyond the pool, the gallery runs parallel to the glazed facade. Its oak posts face the water; stone floor and plaster hanging wall continue into a walnut worktable and enquiry desk. The four exhibit images use the existing credited hero images. Visitors can activate a framed work by pointer or its HTML link. Progressively warm the practical lighting and reduce daylight as the camera travels west along the gallery. Preserve the house framing on reversal. The last desk view looks back toward the court. Keep library, gallery viewer and enquiry form semantic and operable independently of rendering.
## Camera and assets

| Stop | Eye in metres | Focus |
|---|---|---|
| Finished house | 13.8, 8.6, 18.2 | Court-facing facade |
| Court | 11.9, 4.7, 10 | Living wing |
| Colonnade | 11.4, 1.7, 10.3 | Entry into the gallery |
| Gallery | x = 10.4, 5.4, 0.4, −4.6 at y = 1.64 and z = 13.1 | Four credited project photographs on the hanging wall |
| Worktable | −10.4, 1.64, 13.9 | Three shared finish samples |
| Library | −13.2, 1.65, 14.3 | Studio folios |
| Desk | −18.8, 1.7, 16.8 | Warm desk light and view toward the open side |

The exhibit photographs come from the four existing project records. The house uses its authored room targets and lens values. Studio travel interpolates independent eye and target coordinates. Camera and sunlight derive from the same position. A shared set of box instances forms the gallery bays. The software renderer substitutes simpler shading and lower-detail distant planting during the crossing. The fallback court, worktable and desk photographs in assets/room-views are stills of the procedural model.
