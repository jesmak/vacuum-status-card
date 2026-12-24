import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MAP_POLL_MS } from "../src/const";
import type { HassEntity } from "../src/hass";
import { MapSource } from "../src/map-source";
import { pictureOf } from "./fixtures";

const camera = (state = "idle", id = "camera.rosie"): HassEntity => ({
    entity_id: id,
    state,
    last_changed: "",
    attributes: { entity_picture: `/${id}.png` },
});

/** Any picture that isn't Valetudo's. */
const picture = () => ({ ok: true, blob: async () => ({ arrayBuffer: async () => new ArrayBuffer(4) }) });

let made: number;
let source: MapSource;
const fetched = vi.fn();

beforeEach(() => {
    vi.useFakeTimers();
    made = 0;
    fetched.mockReset().mockImplementation(async () => picture());
    vi.stubGlobal("fetch", fetched);
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:${++made}`);
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    source = new MapSource(() => undefined);
});

afterEach(() => {
    source.pause();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const settled = () => vi.advanceTimersByTimeAsync(0);

describe("MapSource", () => {
    it("reads the map once for a state, and again when the picture's or the robot's changes", async () => {
        source.follow(camera(), "docked", false);
        source.follow(camera(), "docked", false);
        await settled();
        expect(fetched).toHaveBeenCalledTimes(1);
        source.follow(camera("streaming"), "docked", false);
        await settled();
        source.follow(camera("streaming"), "idle", false);
        await settled();
        expect(fetched).toHaveBeenCalledTimes(3);
    });

    it("reads a camera again every few seconds while the robot moves, and stops when it stops or the card is off the page", async () => {
        source.follow(camera(), "cleaning", true);
        await vi.advanceTimersByTimeAsync(MAP_POLL_MS * 3);
        expect(fetched).toHaveBeenCalledTimes(4);
        source.follow(camera(), "docked", false);
        await vi.advanceTimersByTimeAsync(MAP_POLL_MS * 3);
        expect(fetched).toHaveBeenCalledTimes(5);
        source.follow(camera(), "cleaning", true);
        source.pause();
        await vi.advanceTimersByTimeAsync(MAP_POLL_MS * 3);
        expect(fetched).toHaveBeenCalledTimes(6);
    });

    it("keeps the last map when a read fails, and lets its picture go once a newer one is there", async () => {
        source.follow(camera(), "docked", false);
        await settled();
        fetched.mockRejectedValueOnce(new Error("offline"));
        source.follow(camera("b"), "docked", false);
        await settled();
        expect(source).toMatchObject({ map: { picture: "blob:1" }, failed: true });
        expect(URL.revokeObjectURL).not.toHaveBeenCalled();
        source.follow(camera("c"), "docked", false);
        await settled();
        expect(source).toMatchObject({ map: { picture: "blob:2" }, failed: false });
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:1");
    });

    it("tries again to read a map it couldn't, but not one it has", async () => {
        fetched.mockRejectedValueOnce(new Error("offline"));
        source.follow(camera(), "docked", false);
        await settled();
        source.retry();
        await settled();
        expect(source).toMatchObject({ map: { picture: "blob:1" }, failed: false });
        source.retry();
        await settled();
        expect(fetched).toHaveBeenCalledTimes(2);
    });

    it("lets the picture go off the page, also one that comes only then, and reads it again back on it", async () => {
        source.follow(camera(), "docked", false);
        await settled();
        source.follow(camera("b"), "docked", false);
        source.pause();
        await settled();
        expect(source.map).toBeUndefined();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:1");
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:2");
        source.follow(camera("b"), "docked", false);
        await settled();
        expect(source.map).toEqual({ picture: "blob:3" });
    });

    it("has nothing to show in a Valetudo picture whose map has no rooms and no floor", async () => {
        const bytes = pictureOf({ pixelSize: 5, layers: [], entities: [] });
        fetched.mockImplementation(async () => ({ ok: true, blob: async () => ({ arrayBuffer: async () => bytes }) }));
        // Unpacking the map takes real time.
        vi.useRealTimers();
        source.follow(camera(), "docked", false);
        await vi.waitFor(() => expect(source.failed).toBe(true));
        expect(source.map).toBeUndefined();
        expect(URL.createObjectURL).not.toHaveBeenCalled();
    });

    it("reads once more for what changed during a read, and drops the answer of an entity no longer followed", async () => {
        let answer: (value: unknown) => void = () => undefined;
        fetched.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
        source.follow(camera(), "docked", false);
        source.follow(camera("idle", "camera.other"), "docked", false);
        answer(picture());
        await settled();
        expect(fetched.mock.calls.map(([address]) => address)).toEqual(["/camera.rosie.png", "/camera.other.png"]);
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:1");
        expect(source.map).toEqual({ picture: "blob:2" });
    });
});
