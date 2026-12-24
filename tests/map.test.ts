// @vitest-environment node
import { describe, expect, it } from "vitest";

import { labelsOf, shapeOf, valetudoMap } from "../src/map";
import type { MapShape, ValetudoMap } from "../src/map";
import { demoMap } from "./fixtures";

/** A map of one room of 10 × 10 pixels, with anything changed. */
function small(changes: Partial<ValetudoMap> = {}): ValetudoMap {
    const rows = Array.from({ length: 10 }, (_, row) => [100, 200 + row, 10]).flat();
    return {
        pixelSize: 5,
        layers: [{ type: "segment", metaData: { segmentId: 1, name: "Den" }, compressedPixels: rows }],
        entities: [],
        ...changes,
    };
}

describe("valetudoMap", () => {
    it("reads the map out of Valetudo's picture", async () => {
        const map = await valetudoMap(demoMap());
        expect(map?.pixelSize).toBe(5);
        expect(map?.layers.filter(({ type }) => type === "segment").map(({ metaData }) => metaData.name)).toContain("Kitchen");
    });

    it("finds none in another picture, in a cut one, or in something that is no picture", async () => {
        const whole = demoMap();
        expect(await valetudoMap(whole.slice(0, 60))).toBeUndefined();
        expect(await valetudoMap(whole.slice(0, whole.byteLength - 40))).toBeUndefined();
        expect(await valetudoMap(new TextEncoder().encode("<svg></svg>").buffer)).toBeUndefined();
        expect(await valetudoMap(new ArrayBuffer(0))).toBeUndefined();
    });
});

describe("shapeOf", () => {
    it("draws every room with its size, and knows the room the robot is in", async () => {
        const shape = shapeOf((await valetudoMap(demoMap()))!)!;
        expect(shape.rooms).toHaveLength(9);
        // 80 × 62 and 58 × 10 pixels of 5 cm, less a cabinet of 26 × 9 and four legs of 3 × 3.
        expect(shape.rooms.find(({ name }) => name === "Living room")?.area).toBeCloseTo(13.175, 3);
        expect(shape.robotRoom).toBe("16");
        expect(shape.dock).toBeDefined();
        expect(shape.track.split(" ").length).toBeGreaterThan(5);
    });

    it("crops to the rooms with a margin for the walls, and drops what a stray beam saw through a window", () => {
        const stray = { type: "floor", metaData: {}, compressedPixels: [300, 205, 4] };
        const shape = shapeOf(small({ layers: [...small().layers, stray] }))!;
        expect([shape.width, shape.height]).toEqual([20, 20]);
        expect(shape.floor).toBe("");
        expect(shape.rooms[0].path.startsWith("M5 5h10v1h-10z")).toBe(true);
    });

    it("crops to the floor when there are no rooms, and gives none for an empty map", () => {
        const floor = { type: "floor", metaData: {}, compressedPixels: [10, 10, 4, 10, 11, 4] };
        expect(shapeOf(small({ layers: [floor] }))).toMatchObject({ width: 14, height: 12, rooms: [] });
        expect(shapeOf(small({ layers: [] }))).toBeUndefined();
    });

    it("puts an L-shaped room's name inside the room, where the middle of its bounds isn't", () => {
        // A long thin foot and a wide block at its left end, like an L.
        const rows = Array.from({ length: 30 }, (_, row) => [0, row, row < 24 ? 10 : 40]).flat();
        const [room] = shapeOf(small({ layers: [{ type: "segment", metaData: { segmentId: 7 }, compressedPixels: rows }] }))!.rooms;
        const [x, y] = [room.x - 5, room.y - 5];
        expect(y < 24 ? x < 10 : x < 40).toBe(true);
    });

    it("fills in the furniture for a press, but not a gap as wide as a room, nor the drawn floor", () => {
        const runs = [0, 0, 10, 30, 0, 10, 0, 1, 10, 60, 1, 10];
        const [room] = shapeOf(small({ layers: [{ type: "segment", metaData: { segmentId: 1 }, compressedPixels: runs }] }))!.rooms;
        expect(room.press).toBe("M5 5h40v1h-40zM5 6h10v1h-10zM65 6h10v1h-10z");
        expect(room.path.match(/M/g)).toHaveLength(4);
    });

    it("leaves a gap with another room in it to that room, however narrow", () => {
        const layer = (segmentId: number, compressedPixels: number[]) => ({ type: "segment", metaData: { segmentId }, compressedPixels });
        const [around] = shapeOf(small({ layers: [layer(1, [0, 0, 10, 20, 0, 10, 0, 1, 10, 20, 1, 10]), layer(2, [12, 0, 4])] }))!.rooms;
        expect(around.press).toBe("M5 5h10v1h-10zM25 5h10v1h-10zM5 6h30v1h-30z");
    });

    it("counts a room's size from its pixels when the map doesn't tell it", () => {
        expect(shapeOf(small())!.rooms[0].area).toBeCloseTo(0.25);
    });

    it("tells no room of a robot that is outside them all, and no place of a robot the map lacks", () => {
        const outside = small({ entities: [{ type: "robot_position", points: [0, 0] }] });
        expect(shapeOf(outside)!.robotRoom).toBeUndefined();
        expect(shapeOf(small())!.robot).toBeUndefined();
    });
});

describe("labelsOf", () => {
    const room = (id: string, x: number, y: number, width: number, area: number) => ({
        id,
        name: id,
        x,
        y,
        width,
        area,
        path: "",
        press: "",
    });
    const shape = (rooms: MapShape["rooms"], dock?: MapShape["dock"]): MapShape => ({
        width: 100,
        height: 100,
        rooms,
        floor: "",
        walls: "",
        track: "",
        dock,
    });
    const measure = (name: string) => name.length * 6;
    const names = (labels: Array<{ name: string }>) => labels.map(({ name }) => name);

    it("names a room by its area, and by the robot's own name without one", () => {
        const rooms = [room("a", 30, 20, 60, 9), room("b", 30, 60, 60, 8)];
        expect(names(labelsOf(shape(rooms), new Map([["a", "Kitchen"]]), 1, measure))).toEqual(["Kitchen", "b"]);
    });

    it("moves a name off a larger room's and the dock's mark, and leaves one with no place out", () => {
        const dock = { x: 50, y: 50 };
        const [moved] = labelsOf(shape([room("abcdef", 50, 50, 60, 9)], dock), new Map(), 1, measure);
        expect(Math.abs(moved.y - 50)).toBeGreaterThanOrEqual(13);
        const crowd = ["aaaaaa", "bbbbbb", "cccccc", "dddddd", "eeeeee"].map((id, index) => room(id, 50, 50, 60, 9 - index));
        const labels = labelsOf(shape(crowd), new Map(), 1, measure);
        expect(labels[0].name).toBe("aaaaaa");
        expect(labels.length).toBeLessThan(crowd.length);
    });

    it("keeps a name on the map, and leaves out one far wider than its room", () => {
        const [edge] = labelsOf(shape([room("abcdef", 2, 50, 30, 9)]), new Map(), 1, measure);
        expect(edge.x).toBe(18);
        expect(labelsOf(shape([room("abcdefghijkl", 50, 50, 10, 9)]), new Map(), 1, measure)).toEqual([]);
    });
});
