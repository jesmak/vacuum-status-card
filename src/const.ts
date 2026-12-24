/** Replaced at build time with the version in package.json. */
declare const __CARD_VERSION__: string;

export const CARD_VERSION = __CARD_VERSION__;

/** How far back the card looks for the last cleaning. Home Assistant keeps 10 days of history by default. */
export const HISTORY_DAYS = 10;

/** How far back the card looks in the long-term statistics, for a robot that counts its cleanings. */
export const STATISTICS_DAYS = 400;

/** How often the card redraws itself between state changes, so "yesterday" ages on its own. */
export const TICK_MS = 60_000;

/** How often a camera's map is read again while the robot is out, as a camera doesn't tell when its picture changes. */
export const MAP_POLL_MS = 5_000;

/** The vacuum entity's supported_features bits. */
export const FEATURE_PAUSE = 4;
export const FEATURE_STOP = 8;
export const FEATURE_RETURN_HOME = 16;
export const FEATURE_FAN_SPEED = 32;
export const FEATURE_LOCATE = 512;
export const FEATURE_START = 8192;
export const FEATURE_CLEAN_AREA = 16384;

/** The card's icon while there is no vacuum to take it from. */
export const DEFAULT_ICON = "mdi:robot-vacuum";
