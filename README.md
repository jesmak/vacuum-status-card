# Vacuum status card

Home Assistant dashboard card for a robot vacuum, with its state, its map, the rooms to clean, its settings, what is
wrong with it, and its buttons.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/rooms-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/rooms-light.png"
      width="400"
      alt="A docked vacuum with a map of nine named rooms, the kitchen and the hallway picked on it, their names and area under it, the suction as four buttons, and a large button to clean the two rooms"
    />
  </picture>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/cleaning-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/cleaning-light.png"
      width="400"
      alt="A vacuum cleaning the kitchen, the vacuum and the track it has driven on the map, the area and the time so far under it, and a large pause button beside dock and locate"
    />
  </picture>
</p>

## What is it?

A custom card for a robot vacuum. It shows what the vacuum is doing and in which room, its battery, its map, and when it
last cleaned. Rooms are picked on the map or from a row of names, and one large button does what makes sense now. It
cleans the picked rooms or everything, pauses, or continues. The suction and settings such as the water and the number of
passes are on the card too. A worn filter, a full dustbin or an error shows beside the name, and opens in a popup with a
button to mark the part as changed. Besides the full card there is a compact one, and a single line that opens the full
card.

The card needs only the vacuum's `vacuum` entity. It finds the rest on the vacuum's own device. How much there is to find
depends on the integration, see [Integrations](#integrations).

With [Valetudo](https://valetudo.cloud) the card draws the map itself, in your theme's colours, and the rooms are picked
on it. No other integration or card is needed for that.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/vacuum-status-card`
2. Open Vacuum status card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/vacuum-status-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/vacuum-status-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option but `rows` and `height` can be set in the card's visual editor.

| Name                | Type    | Description                                                                                                                     | Default                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `type`              | string  | `custom:vacuum-status-card`                                                                                                     | required                                  |
| `entity`            | string  | The vacuum's `vacuum` entity                                                                                                    | required                                  |
| `layout`            | string  | `full`, `compact` with only the name, the state, the problems and the buttons, or `line`, a single row. See [Layouts](#layouts) | `full`                                    |
| `name`              | string  | Replaces the device's name. A name of a space hides it and puts the vacuum's state in its place                                 |                                           |
| `icon_mode`         | string  | `auto` is the vacuum entity's own icon. `custom` is `icon`, and no icon without one                                             | `custom` with an `icon`, otherwise `auto` |
| `icon`              | string  | An icon of your own, such as `mdi:broom`, with `icon_mode: custom`                                                              |                                           |
| `icon_color`        | boolean | Whether the icon takes the colour of the vacuum's state                                                                         | `true`                                    |
| `hide`              | list    | Parts the full layout leaves out, of `map`, `rooms`, `details` (the last cleaning and the one under way) and `settings`         |                                           |
| `map_rows`          | number  | The map's height in a dashboard's rows, from 2 to 12                                                                            | By the map's shape                        |
| `entities`          | map     | The vacuum's other entities, only where they differ from what the card finds. See below                                         |                                           |
| `selects`           | list    | Up to three `select` entities to show as menus beside the suction, in place of those found                                      |                                           |
| `consumables`       | list    | Sensors of what a wearing part has left, in place of those found                                                                |                                           |
| `problems`          | list    | Sensors that are on when something is wrong, in place of those found                                                            |                                           |
| `rows`              | number  | The full card's height in a dashboard's rows, for a view without a layout tab. See [Sizes](#sizes)                              |                                           |
| `height`            | string  | The full card's height as a CSS length, such as `400px`, in place of `rows`                                                     |                                           |
| `tap_action`        | action  | What a tap on the icon or the state does, as a [Home Assistant action](https://www.home-assistant.io/dashboards/actions/)       | `action: more-info`                       |
| `hold_action`       | action  | What a hold on them does                                                                                                        | `action: none`                            |
| `double_tap_action` | action  | What a double tap on them does                                                                                                  | `action: none`                            |

An empty list for `selects`, `consumables` or `problems` shows none.

Each key of `entities` is one of the slots below, and its value an entity id, or `none` to leave the slot out. A slot
left out of `entities` uses what the card found.

| Slot         | Domain          | What it is                                   | Found for any vacuum by                   |
| ------------ | --------------- | -------------------------------------------- | ----------------------------------------- |
| `map`        | image or camera | The map's picture                            | An image or a camera with `map` in its ID |
| `battery`    | sensor          | Battery level                                | Device class `battery`                    |
| `room`       | sensor          | The room the vacuum is in                    |                                           |
| `area`       | sensor          | The area cleaned, last time or so far        |                                           |
| `time`       | sensor          | The time cleaned, last time or so far        |                                           |
| `last_clean` | sensor          | When the last cleaning ended                 |                                           |
| `count`      | sensor          | The number of cleanings in the vacuum's life |                                           |
| `error`      | sensor          | The error                                    |                                           |
| `dock_error` | sensor          | The dock's error                             |                                           |

The editor shows what was found for each slot.

## What it shows

- **The state** under the vacuum's name, with the room it is cleaning and its battery. It is blue while the vacuum moves
  and red in an error.
- **The map.** Valetudo's is drawn by the card, with the rooms, the dock, and during a cleaning the vacuum and its track.
  Any other is the picture the integration gives. A camera's map is read again every five seconds while the vacuum moves.
- **The rooms**, on the map the card draws, and otherwise as a row of names. Pressing a room picks it, and the large
  button then cleans the picked ones.
- **The last cleaning**, with its area and time ("Last cleaned yesterday at 10:06 AM · 58 m² · 54 min"), or during a
  cleaning those of the one under way. While rooms are picked, the line has their names and area.
- **The settings.** The suction is a row of buttons when it is the only one, has at most five speeds and their names fit.
  Otherwise every setting is a menu.
- **The large button** pauses while the vacuum moves, continues a cleaning that isn't finished, and otherwise starts. A
  vacuum that can't pause is stopped or sent to its dock.
- **Dock** and **locate**, when the vacuum can do them.

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/menus-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/menus-light.png"
      width="510"
      alt="A mopping vacuum with its map as a picture, six rooms as a row of names under it, when it last cleaned, and the suction, the water and the passes as menus"
    />
  </picture>
</p>

### Rooms

Rooms are cleaned with Home Assistant's own `vacuum.clean_area` action, which knows your areas. Link the vacuum's rooms to
them once, in the vacuum entity's settings, where Home Assistant asks which of the vacuum's rooms belong to which area.
The card then shows the linked areas by their names. Until then it says so in place of the last cleaning, and `rooms` in
`hide` turns that off.

On a map the card draws, a room that isn't linked to an area has the name it has in the vacuum's own app, greyed, and
can't be picked. A name that has no place on the map is left out.

### Problems

Each problem is a pill beside the name, the errors first. Those that don't fit there in words are icons, the last one with
the number of problems it stands for. Pointing at one shows its text in a popup, a click or a tap keeps it open, and a
click anywhere else closes it.

- **Error**, while the vacuum is in its error state or its error sensor tells of one.
- **Dock error**, the same from the dock's sensor.
- **Water, detergent, dustbin and dust bag**, while the vacuum's or the dock's sensor says one is empty, full or missing.
- **A worn part**, once its sensor reaches zero. When the integration has a button that resets the part's counter, the
  popup has it too.
- **Any other problem**, by the name of its sensor.
- **Entity not found**, when an entity set in the card's options isn't in Home Assistant. Its popup has the entity IDs.

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/problems-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/problems-light.png"
      width="510"
      alt="A docked vacuum with two yellow pills beside its name, one to change the filter and one to clean the sensors, and the filter's popup open with a button to mark it as changed"
    />
  </picture>
</p>

## Layouts

- **`full`**, the default, has everything above. The parts you don't need can be left out.
- **`compact`** has the name, the state, the problems and the buttons.
- **`line`** is a single row with the state, the problems as one icon and the large button as a round one. Pressing the
  row opens the full card over it.

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/compact-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/compact-light.png"
      width="510"
      alt="The compact layout, a cleaning vacuum's name, state and battery over a large pause button beside dock and locate"
    />
  </picture>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/line-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/line-light.png"
      width="510"
      alt="The line layout, a cleaning vacuum's name over its state and battery, an icon that its sensors need cleaning, and a round pause button"
    />
  </picture>
</p>

## Sizes

The full card is as tall as what it shows. In a sections view it ends on a whole row, and the map takes what is left over.
The layout tab can hold it to a number of rows, and then the map shrinks or grows to fit, and a long row of rooms scrolls.
`map_rows` sets the map's height alone. The compact card is 2 rows and the line 1, which can't be changed.

In a view without a layout tab, `rows` or `height` holds the full card to a height.

The card takes a whole section by default, which is also its greatest width, and can be made as narrow as three quarters
of one.

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/narrow-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/vacuum-status-card/main/docs/images/narrow-light.png"
      width="330"
      alt="A card 320 pixels wide, the map lower, the suction's buttons without icons, and a pause button beside dock and locate"
    />
  </picture>
</p>

## Integrations

Every vacuum in Home Assistant gets its state, buttons, suction, battery, rooms and last cleaning, as far as its
integration has them, and the sensors with the device class `problem`. For these integrations the card knows more entities
by itself:

| Integration                                                                   | What else is found                                                                             |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Valetudo, through [MQTT](https://www.home-assistant.io/integrations/mqtt/)    | The map to pick rooms on, area, time, error, dock, water, mode, wearing parts and their resets |
| [Roborock](https://www.home-assistant.io/integrations/roborock/)              | The map, room, area, time, errors, water, passes, mode, wearing parts and their resets, tanks  |
| [Ecovacs](https://www.home-assistant.io/integrations/ecovacs/)                | The map, area, time, error, water, mode, wearing parts and their resets                        |
| [Xiaomi Home (miio)](https://www.home-assistant.io/integrations/xiaomi_miio/) | Area, time, last cleaning, wearing parts and their resets, water shortage                      |
| [Roomba](https://www.home-assistant.io/integrations/roomba/)                  | The number of cleanings, full dustbin                                                          |
| [ROMY](https://www.home-assistant.io/integrations/romy/)                      | The number of cleanings, empty water tank                                                      |
| [Matter](https://www.home-assistant.io/integrations/matter/)                  | The cleaning mode                                                                              |

The card has been tried with a vacuum of its author's that runs Valetudo. The others follow the integrations' source code.
With another integration, or when something isn't found, choose the entities in the card's editor.

## Examples

### Nothing but the vacuum

```yaml
type: custom:vacuum-status-card
entity: vacuum.rosie
```

### A line that opens the full card, with a lower map

```yaml
type: custom:vacuum-status-card
entity: vacuum.rosie
layout: line
map_rows: 3
```

### Another integration, with its entities chosen

```yaml
type: custom:vacuum-status-card
entity: vacuum.upstairs
entities:
  map: camera.upstairs_live_view
  error: sensor.upstairs_fault
selects:
  - select.upstairs_water_level
consumables:
  - sensor.upstairs_filter_left
```

### Without the map and the settings

```yaml
type: custom:vacuum-status-card
entity: vacuum.rosie
hide:
  - map
  - settings
```

## Data

Everything comes from Home Assistant. That is the vacuum's entities, its map's picture, the rooms linked to areas, and for
the last cleaning the vacuum's last 10 days of history. When the history has no cleaning, the day comes from the long-term
statistics of the number of cleanings, when the vacuum has such a sensor. The map's shape is kept in the browser's own
storage, so the card has the right height before the map is read. The card fetches nothing else.

The map Valetudo gives Home Assistant is a picture with the map's data hidden in it, which the card reads. The format is
[Valetudo's own](https://github.com/Hypfer/Valetudo). This card isn't affiliated with Valetudo or any vacuum's maker.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language.

| Language | State      |
| -------- | ---------- |
| English  | Up to date |
| Finnish  | Up to date |
| German   | Up to date |

A text left out falls back to English, or for most of those under `state` to Home Assistant's word. The
suction's names, the settings' options and the errors come in Home Assistant's words where the integration has them
translated. The texts under `speed` are for the integrations that don't.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/vacuum-status-card.js`, which is
the file the Marketplace installs and is committed to the repository.

| Path                        | What it contains                                                                   |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `src/vacuum-status-card.ts` | The card itself                                                                    |
| `src/editor.ts`             | The visual editor                                                                  |
| `src/companions.ts`         | Finding the vacuum's other entities, by integration                                |
| `src/robot.ts`              | What the states mean, such as the large button, the problems and the last cleaning |
| `src/map.ts`                | Reading Valetudo's map out of its picture, and laying it out                       |
| `src/map-source.ts`         | When the map's picture is read again                                               |
| `src/size.ts`               | The card's heights                                                                 |
| `src/look.ts`               | The parts the cards share, such as the header and the dialog                       |
| `src/localize/languages/`   | The card's texts, one JSON file per language                                       |
| `scripts/demo-map.mjs`      | Draws `docs/map.png`, the made-up home of the screenshots and the tests            |
| `docs/screenshots.json`     | The made-up data the README's screenshots are taken from                           |
| `tests/`                    | Tests, run with vitest                                                             |

A pull request that adds an integration is welcome, from someone who can test it with their own vacuum. Its entities go in
`src/companions.ts`, by the translation keys the integration gives them.

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/vacuum-status-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/vacuum-status-card?style=for-the-badge
[releases]: https://github.com/jesmak/vacuum-status-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/vacuum-status-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=vacuum-status-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/vacuum-status-card.svg?style=for-the-badge
