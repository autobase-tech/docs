// AB-1 and the things on the desk are drawn in one shared coordinate system, so
// the character (behind the desk) and the laptop (on it) can live in two layers
// and still line up at any size.
export const VIEW_WIDTH = 520;
export const VIEW_HEIGHT = 532;
export const VIEW_BOX = `0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`;

// The far edge of the desk. Whatever AB-1 does below this line stays hidden.
export const DESK_Y = 500;

// Vertical axis of the character.
export const AXIS_X = 316;

const round = (value) => Math.round(value * 10) / 10;

// One disk of a database cylinder seen from slightly above: straight sides and
// an elliptical front edge. The head, the mug, the nodes in the cluster diagram and
// the models on the tray are all built from it.
export function disk(cx, rx, ry, top, bottom) {
  const left = cx - rx;
  const right = cx + rx;
  return `M${left} ${top}V${bottom}A${rx} ${ry} 0 0 0 ${right} ${bottom}V${top}A${rx} ${ry} 0 0 1 ${left} ${top}Z`;
}

// The shaded side of the same disk. It starts at `cut`: 0 is the axis of the
// cylinder, 1 its right edge.
export function diskShade(cx, rx, ry, top, bottom, cut = 0.55) {
  const x = round(cx + rx * cut);
  const drop = round(ry * Math.sqrt(1 - cut ** 2));
  const right = cx + rx;
  return `M${x} ${top + drop}V${bottom + drop}A${rx} ${ry} 0 0 0 ${right} ${bottom}V${top}A${rx} ${ry} 0 0 1 ${x} ${top + drop}Z`;
}

// A tapered arm segment: round at the start, cut straight at the end. The other
// shapes follow it, so shading and stripes stay aligned in any pose. Sides run from
// 1 (lit) to -1 (shaded); beyond that is outside the arm.
export function limb(start, end, startRadius, endRadius) {
  const [dx, dy] = [end[0] - start[0], end[1] - start[1]];
  const length = Math.hypot(dx, dy);
  const [nx, ny] = [-dy / length, dx / length];
  const at = (t, side) => {
    const reach = side * (startRadius + (endRadius - startRadius) * t);
    return `${round(start[0] + dx * t + nx * reach)} ${round(start[1] + dy * t + ny * reach)}`;
  };

  // Where a line along the segment leaves its round start.
  const onCap = (side) => {
    const back = (startRadius * Math.sqrt(1 - side ** 2)) / length;
    const reach = side * startRadius;
    return `${round(start[0] - dx * back + nx * reach)} ${round(start[1] - dy * back + ny * reach)}`;
  };

  return {
    outline: `M${at(0, 1)}L${at(1, 1)}L${at(1, -1)}L${at(0, -1)}A${startRadius} ${startRadius} 0 0 0 ${at(0, 1)}Z`,
    // An even strip of shade, as on a tube.
    shade: (from) => `M${at(1, from)}L${onCap(from)}A${startRadius} ${startRadius} 0 0 1 ${at(0, -1)}L${at(1, -1)}Z`,
    // Shade that grows from a point at the start: on the arm up to -1, next to it beyond.
    wedge: (to, end = 1) => `M${at(0, -1)}L${at(end, to)}L${at(end, -1)}Z`,
    ring: (from, to, side = 1) => `M${at(from, side)}L${at(to, side)}L${at(to, -side)}L${at(from, -side)}Z`,
  };
}
