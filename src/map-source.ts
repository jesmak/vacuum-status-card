/**
 * The map's picture, read from the camera or image entity that has it, and read again when it may have changed. Of
 * Valetudo's picture the card gets shapes to draw, of any other the picture itself.
 */
import { MAP_POLL_MS } from "./const";
import type { HassEntity } from "./hass";
import { shapeOf, valetudoMap } from "./map";
import type { MapShape } from "./map";

/** The robot's map as the card shows it: its shapes, or the address of a picture. */
export type RobotMap = { shape: MapShape } | { picture: string };

export class MapSource {
    /** The last map read. It stays when a later read fails. */
    public map?: RobotMap;
    /** Whether the last read failed, or its picture held nothing to show. */
    public failed = false;
    private entity?: HassEntity;
    /** The entity, its state and the robot's, which a map was last read for. */
    private readFor?: string;
    private reading = false;
    /** Whether something changed while a map was being read, so it is read once more. */
    private again = false;
    /** Whether the card is off the page, which it may never come back to. */
    private paused = false;
    private timer?: ReturnType<typeof setInterval>;

    public constructor(private readonly changed: () => void) {}

    /**
     * Follows an entity's picture. It is read when the entity's state changes, which for an image is its time, when the
     * robot's does, and from a camera every few seconds while the robot is `moving`.
     */
    public follow(entity: HassEntity | undefined, robotState: string, moving: boolean): void {
        this.paused = false;
        if (entity?.entity_id !== this.entity?.entity_id) {
            this.drop();
        }
        this.entity = entity;
        const polls = !!entity && moving && entity.entity_id.startsWith("camera.");
        if (polls && this.timer === undefined) {
            this.timer = setInterval(() => void this.read(), MAP_POLL_MS);
        } else if (!polls) {
            this.stop();
        }
        const key = entity && `${entity.entity_id}|${entity.state}|${robotState}`;
        if (key !== this.readFor) {
            this.readFor = key;
            void this.read();
        }
    }

    /** Off the page nothing is read, and no picture is kept in memory. The next `follow` reads the map again. */
    public pause(): void {
        this.stop();
        this.readFor = undefined;
        this.paused = true;
        if (this.map && "picture" in this.map) {
            this.release();
            this.map = undefined;
        }
    }

    /** Reads a map that couldn't be read once more. */
    public retry(): void {
        if (this.failed) void this.read();
    }

    /** Reads the map now, or right after the read under way. A hidden page reads nothing. */
    public async read(): Promise<void> {
        const entity = this.entity;
        const address = entity?.attributes.entity_picture as string | undefined;
        if (!entity || this.paused || document.visibilityState === "hidden") {
            return;
        }
        if (this.reading) {
            this.again = true;
            return;
        }
        this.again = false;
        this.reading = true;
        let map: RobotMap | undefined;
        try {
            const response = address ? await fetch(address, { cache: "no-store" }) : undefined;
            if (response?.ok) {
                const picture = await response.blob();
                const drawn = await valetudoMap(await picture.arrayBuffer());
                const shape = drawn && shapeOf(drawn);
                // Valetudo's picture without its map only says to install a card for it.
                map = shape ? { shape } : drawn ? undefined : { picture: URL.createObjectURL(picture) };
            }
        } catch {
            // The last map stays, and the card says so when there is none.
        }
        this.reading = false;
        if (this.paused || entity.entity_id !== this.entity?.entity_id) {
            if (map && "picture" in map) URL.revokeObjectURL(map.picture);
            void this.read();
            return;
        }
        this.failed = !map;
        if (map) {
            this.release();
            this.map = map;
        }
        this.changed();
        if (this.again) void this.read();
    }

    private stop(): void {
        clearInterval(this.timer);
        this.timer = undefined;
    }

    private drop(): void {
        this.stop();
        this.release();
        this.map = undefined;
        this.failed = false;
        this.readFor = undefined;
    }

    private release(): void {
        if (this.map && "picture" in this.map) URL.revokeObjectURL(this.map.picture);
    }
}
