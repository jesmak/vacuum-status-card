// Writes docs/map.png, a made-up home in the picture Valetudo hides its map in, for the screenshots and the tests.
// Run it by hand after changing the home: node scripts/demo-map.mjs
import { Buffer } from "node:buffer";
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const PIXEL_CM = 5;
/** Where the home is on the robot's map, in pixels. */
const OFFSET = { x: 400, y: 460 };

/** Rooms as rectangles of x, y, width and height, a room of two parts being L-shaped. */
const ROOMS = [
    { id: "16", name: "Kitchen", parts: [[82, 0, 50, 46]] },
    {
        id: "17",
        name: "Living room",
        parts: [
            [0, 0, 80, 62],
            [0, 62, 58, 10],
        ],
    },
    { id: "18", name: "Bedroom", parts: [[134, 0, 66, 60]] },
    {
        id: "19",
        name: "Hallway",
        parts: [
            [60, 64, 72, 18],
            [82, 48, 50, 16],
            [60, 82, 24, 48],
        ],
    },
    { id: "20", name: "Kids' room", parts: [[0, 74, 58, 56]] },
    { id: "21", name: "Bathroom", parts: [[134, 62, 30, 36]] },
    {
        id: "22",
        name: "Study",
        parts: [
            [166, 62, 34, 68],
            [134, 100, 32, 30],
        ],
    },
    { id: "23", name: "Closet", parts: [[86, 84, 14, 46]] },
    { id: "24", name: "Laundry", parts: [[102, 84, 30, 46]] },
];

/** Furniture the robot goes around: legs and cabinets. */
const FURNITURE = [
    [8, 10, 26, 9],
    [56, 30, 3, 3],
    [66, 30, 3, 3],
    [56, 44, 3, 3],
    [66, 44, 3, 3],
    [82, 0, 50, 7],
    [100, 24, 12, 8],
    [150, 4, 34, 22],
    [2, 100, 18, 28],
    [40, 122, 16, 8],
    [134, 62, 8, 12],
    [186, 80, 12, 30],
    [118, 116, 14, 14],
];

/** Doorways between the rooms, which are floor and no room. */
const DOORS = [
    [80, 50, 2, 10],
    [100, 46, 12, 2],
    [132, 50, 2, 8],
    [58, 100, 2, 10],
    [132, 72, 2, 8],
    [132, 108, 2, 10],
    [84, 100, 2, 8],
    [164, 110, 2, 8],
];

const inside = (rectangles, x, y) =>
    rectangles.some(([left, top, width, height]) => x >= left && x < left + width && y >= top && y < top + height);
const roomAt = (x, y) => (inside(FURNITURE, x, y) ? undefined : ROOMS.find(({ parts }) => inside(parts, x, y)));
const isFloor = (x, y) => !!roomAt(x, y) || inside(DOORS, x, y);

/** Runs of `x, y, length` of the pixels that `test` picks. */
function runs(test) {
    const compressed = [];
    for (let y = -2; y < 132; y++) {
        for (let x = -2; x < 202; x++) {
            if (!test(x, y)) continue;
            const start = x;
            while (x < 202 && test(x, y)) x++;
            compressed.push(start + OFFSET.x, y + OFFSET.y, x - start);
        }
    }
    return compressed;
}

const count = (pixels) => pixels.filter((_, index) => index % 3 === 2).reduce((sum, length) => sum + length, 0);
const layer = (type, compressedPixels, metaData = {}) => ({
    __class: "MapLayer",
    type,
    metaData: { ...metaData, area: count(compressedPixels) * PIXEL_CM ** 2 },
    compressedPixels,
});

/** A wall is what isn't floor right beside floor. */
const isWall = (x, y) =>
    !isFloor(x, y) && !inside(FURNITURE, x, y) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => isFloor(x + dx, y + dy)));

/** Back and forth over a part of a room, along it and a lane further each time. */
function lanes(left, top, width, height) {
    const points = [];
    for (let row = 0; row * 5 < height; row++) {
        const ends = row % 2 ? [left + width, left] : [left, left + width];
        points.push([ends[0], top + row * 5], [ends[1], top + row * 5]);
    }
    return points;
}

const centimetres = (points) => points.flatMap(([x, y]) => [(x + OFFSET.x) * PIXEL_CM, (y + OFFSET.y) * PIXEL_CM]);
const DOCK = [74, 66];
const track = [DOCK, [74, 56], [90, 56], [106, 50], [106, 36], [86, 38], ...lanes(86, 10, 42, 12), [120, 24]];
const entity = (type, points, metaData = {}) => ({ __class: "PointMapEntity", type, metaData, points: centimetres(points) });

const map = {
    __class: "ValetudoMap",
    metaData: { version: 2 },
    size: { x: 5120, y: 5120 },
    pixelSize: PIXEL_CM,
    layers: [
        layer(
            "floor",
            runs((x, y) => inside(DOORS, x, y) && !roomAt(x, y)),
        ),
        layer("wall", runs(isWall)),
        ...ROOMS.map(({ id, name }) =>
            layer(
                "segment",
                runs((x, y) => roomAt(x, y)?.id === id),
                { segmentId: id, name, active: false },
            ),
        ),
    ],
    entities: [entity("path", track), entity("charger_location", [DOCK]), entity("robot_position", [track.at(-1)], { angle: 90 })],
};

function chunk(type, data) {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, sum]);
}

// One see-through pixel, as the map is in the text chunk after it.
const header = Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0]);
const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.alloc(5))),
    chunk("zTXt", Buffer.concat([Buffer.from("ValetudoMap\0\0", "latin1"), deflateSync(JSON.stringify(map))])),
    chunk("IEND", Buffer.alloc(0)),
]);
writeFileSync(new URL("../docs/map.png", import.meta.url), png);
console.log(`docs/map.png, ${png.length} bytes`);
