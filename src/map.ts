// Valetudo's map, which it hides as text in the picture it gives Home Assistant: reading it out of the picture, and
// turning it into shapes the card draws, rooms to press among them.

/** A room, a floor or a wall, its pixels as runs of `x, y, length`. */
interface MapLayer {
    type: string;
    metaData: { segmentId?: string | number; name?: string; area?: number };
    compressedPixels?: number[];
}

interface MapEntity {
    type: string;
    /** In centimetres, `x, y` after each other. */
    points: number[];
}

export interface ValetudoMap {
    /** A pixel's side in centimetres. */
    pixelSize: number;
    layers: MapLayer[];
    entities: MapEntity[];
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const KEYWORD = "ValetudoMap\0\0";

/** The map inside Valetudo's picture, or undefined for any other picture. */
export async function valetudoMap(bytes: ArrayBuffer): Promise<ValetudoMap | undefined> {
    const view = new DataView(bytes);
    if (bytes.byteLength < PNG_SIGNATURE.length || PNG_SIGNATURE.some((byte, index) => view.getUint8(index) !== byte)) return undefined;
    // A chunk is its length, its type, its data and a checksum.
    for (let at = PNG_SIGNATURE.length; at + 12 <= bytes.byteLength;) {
        const length = view.getUint32(at);
        const start = at + 8;
        if (start + length > bytes.byteLength) return undefined;
        if (ascii(view, at + 4, 4) === "zTXt" && length > KEYWORD.length && ascii(view, start, KEYWORD.length) === KEYWORD) {
            return JSON.parse(await inflate(bytes.slice(start + KEYWORD.length, start + length))) as ValetudoMap;
        }
        at = start + length + 4;
    }
    return undefined;
}

function ascii(view: DataView, start: number, length: number): string {
    return Array.from({ length }, (_, index) => String.fromCharCode(view.getUint8(start + index))).join("");
}

async function inflate(bytes: ArrayBuffer): Promise<string> {
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"))).text();
}

/** A place on the map, in its pixels from the top left corner of what is drawn. */
interface Point {
    x: number;
    y: number;
}

/** A room as it is drawn. `x` and `y` are where its name goes, in the middle of its widest part. */
interface RoomShape extends Point {
    id: string;
    /** The name given in the robot's own app, or none. */
    name: string;
    /** In square metres. */
    area: number;
    /** The room's greatest width in pixels. */
    width: number;
    path: string;
    /** The path with the furniture in the room filled in, for a press. */
    press: string;
}

export interface MapShape {
    width: number;
    height: number;
    rooms: RoomShape[];
    /** Floor that belongs to no room. */
    floor: string;
    walls: string;
    /** Where the robot has been on this cleaning, as an SVG polyline's points. */
    track: string;
    dock?: Point;
    robot?: Point;
    /** The room the robot is in. */
    robotRoom?: string;
}

type Run = [x: number, y: number, length: number];

/** Room left around the rooms for the walls, in pixels. */
const MARGIN = 5;

function runsOf(layer: MapLayer): Run[] {
    const pixels = layer.compressedPixels ?? [];
    return Array.from({ length: Math.floor(pixels.length / 3) }, (_, index) => pixels.slice(index * 3, index * 3 + 3) as Run);
}

/** The widest piece of furniture, in centimetres, that a press on still picks the room it is in. */
const FURNITURE_CM = 200;

/**
 * A room's runs with the gaps in a row filled in up to `most` pixels, as the robot leaves a hole under a table or a bed.
 * A gap with some of another room in it is no furniture. `rows` has every room's runs by their row.
 */
function filled(runs: Run[], most: number, rows: Map<number, Run[]>): Run[] {
    const whole: Run[] = [];
    for (const [x, y, length] of [...runs].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
        const last = whole.at(-1);
        const end = last?.[1] === y ? last[0] + last[2] : -Infinity;
        const empty = x - end <= most && !rows.get(y)?.some(([from, , width]) => from < x && from + width > end);
        if (last && empty) last[2] = x + length - last[0];
        else whole.push([x, y, length]);
    }
    return whole;
}

/** The map as shapes, cropped to its rooms, or to its floor when it has none. Undefined for a map with neither. */
export function shapeOf(map: ValetudoMap): MapShape | undefined {
    const layers = map.layers.map((layer) => ({ ...layer, runs: runsOf(layer) }));
    const rooms = layers.filter((layer) => layer.type === "segment" && layer.runs.length);
    const floors = layers.filter((layer) => layer.type === "floor" && layer.runs.length);
    const ground = (rooms.length ? rooms : floors).flatMap((layer) => layer.runs);
    if (!ground.length) return undefined;
    let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y, length] of ground) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x + length);
        bottom = Math.max(bottom, y + 1);
    }
    left -= MARGIN;
    top -= MARGIN;
    const width = right + MARGIN - left;
    const height = bottom + MARGIN - top;

    const rows = new Map<number, Run[]>();
    for (const run of rooms.flatMap((room) => room.runs)) rows.set(run[1], [...(rows.get(run[1]) ?? []), run]);

    const pathOf = (runs: Run[]): string =>
        runs
            .map(([x, y, length]) => {
                const from = Math.max(x - left, 0);
                const to = Math.min(x + length - left, width);
                const row = y - top;
                return row >= 0 && row < height && from < to ? `M${from} ${row}h${to - from}v1h${from - to}z` : "";
            })
            .join("");
    const point = (type: string): Point | undefined => {
        const points = map.entities.find((entity) => entity.type === type)?.points ?? [];
        return points.length < 2 ? undefined : { x: points[0] / map.pixelSize - left, y: points[1] / map.pixelSize - top };
    };
    const robot = point("robot_position");
    const track = map.entities.filter((entity) => entity.type === "path").flatMap((entity) => entity.points);
    const at = robot && ([Math.floor(robot.x + left), Math.floor(robot.y + top)] as const);
    const robotRoom = at && rooms.find((room) => room.runs.some(([x, y, length]) => y === at[1] && x <= at[0] && at[0] < x + length));
    return {
        width,
        height,
        rooms: rooms.map(({ metaData, runs }) => {
            const middle = middleOf(runs);
            const pixels = runs.reduce((sum, [, , length]) => sum + length, 0);
            return {
                id: String(metaData.segmentId),
                name: metaData.name ?? "",
                area: (metaData.area ?? pixels * map.pixelSize ** 2) / 10_000,
                width:
                    runs.reduce((most, [x, , length]) => Math.max(most, x + length), 0) -
                    runs.reduce((least, [x]) => Math.min(least, x), Infinity),
                path: pathOf(runs),
                press: pathOf(filled(runs, FURNITURE_CM / map.pixelSize, rows)),
                x: middle.x - left,
                y: middle.y - top,
            };
        }),
        floor: pathOf(floors.flatMap((layer) => layer.runs)),
        walls: pathOf(layers.filter((layer) => layer.type === "wall").flatMap((layer) => layer.runs)),
        track: Array.from({ length: Math.floor(track.length / 2) }, (_, index) =>
            [track[index * 2] / map.pixelSize - left, track[index * 2 + 1] / map.pixelSize - top].map((value) => value.toFixed(1)).join(),
        ).join(" "),
        dock: point("charger_location"),
        robot,
        robotRoom: robotRoom ? String(robotRoom.metaData.segmentId) : undefined,
    };
}

/**
 * The middle of a room's widest part, which is inside the room whatever its shape: every pixel's distance to the room's
 * edge, spread inwards from the edge a step at a time, and of the pixels nearly as far in as any, the one nearest to the
 * middle of them all.
 */
function middleOf(runs: Run[]): Point {
    const left = runs.reduce((least, [x]) => Math.min(least, x), Infinity) - 1;
    const top = runs.reduce((least, [, y]) => Math.min(least, y), Infinity) - 1;
    const width = runs.reduce((most, [x, , length]) => Math.max(most, x + length), 0) - left + 1;
    const height = runs.reduce((most, [, y]) => Math.max(most, y + 1), 0) - top + 1;
    // Each pixel's distance to the edge: 0 outside the room, -1 where it isn't known yet.
    const depths = new Int16Array(width * height);
    for (const [x, y, length] of runs) {
        const start = (y - top) * width + x - left;
        depths.fill(-1, start, start + length);
    }
    const pixels: number[] = [];
    depths.forEach((depth, pixel) => depth && pixels.push(pixel));
    const steps = [1, -1, width, -width];
    let edge = pixels.filter((pixel) => steps.some((step) => depths[pixel + step] === 0));
    edge.forEach((pixel) => (depths[pixel] = 1));
    let deepest = 1;
    while (edge.length) {
        const inner: number[] = [];
        for (const pixel of edge) {
            for (const step of steps) {
                if (depths[pixel + step] !== -1) continue;
                depths[pixel + step] = deepest + 1;
                inner.push(pixel + step);
            }
        }
        if (inner.length) deepest++;
        edge = inner;
    }
    const best = pixels.filter((pixel) => depths[pixel] >= deepest * 0.85);
    const columns = best.map((pixel) => pixel % width);
    const rows = best.map((pixel) => Math.floor(pixel / width));
    const x = columns.reduce((sum, value) => sum + value, 0) / best.length;
    const y = rows.reduce((sum, value) => sum + value, 0) / best.length;
    const off = (index: number) => Math.hypot(columns[index] - x, rows[index] - y);
    const nearest = best.reduce((least, _, index) => (off(index) < off(least) ? index : least), 0);
    return { x: columns[nearest] + left + 0.5, y: rows[nearest] + top + 0.5 };
}

/** A room's name on the drawn map, in the layout's pixels from the map's top left corner. */
export interface MapLabel extends Point {
    id: string;
    name: string;
}

/** A name's height, and the least room between two names side by side. */
const LABEL_PX = 13;
const LABEL_GAP_PX = 4;
/** The room the dock's mark takes, which no name covers. */
const DOCK_PX = { width: 20, height: 18 };
/** How far a name may move up or down from its room's middle to clear another, tried in this order. */
const LABEL_SHIFTS = [0, -7, 7, -13, 13, -16, 16];
/** How much wider than its room a name may be: this many times the room's width, and these pixels more. */
const LABEL_OVER = { share: 1.9, px: 14 };

/**
 * Where the rooms' names go on a map drawn at `scale`, the largest room first. A name may run past its room, but not over
 * another name, the dock or the map's edge, and one with no place is left out. `measure` gives a name's width in pixels.
 */
export function labelsOf(shape: MapShape, names: Map<string, string>, scale: number, measure: (name: string) => number): MapLabel[] {
    const taken: Array<Point & { width: number; height: number }> = [];
    if (shape.dock) taken.push({ x: shape.dock.x * scale, y: shape.dock.y * scale, ...DOCK_PX });
    const labels: MapLabel[] = [];
    for (const room of [...shape.rooms].sort((a, b) => b.area - a.area)) {
        const name = names.get(room.id) ?? room.name;
        if (!name) continue;
        const width = measure(name);
        if (width > shape.width * scale || width > room.width * scale * LABEL_OVER.share + LABEL_OVER.px) continue;
        const x = Math.min(shape.width * scale - width / 2, Math.max(width / 2, room.x * scale));
        for (const shift of LABEL_SHIFTS) {
            const y = room.y * scale + shift;
            const free =
                y >= LABEL_PX / 2 &&
                y <= shape.height * scale - LABEL_PX / 2 &&
                taken.every(
                    (other) =>
                        Math.abs(other.x - x) >= (other.width + width) / 2 + LABEL_GAP_PX ||
                        Math.abs(other.y - y) >= (other.height + LABEL_PX) / 2,
                );
            if (!free) continue;
            taken.push({ x, y, width, height: LABEL_PX });
            labels.push({ id: room.id, name, x, y });
            break;
        }
    }
    return labels;
}
