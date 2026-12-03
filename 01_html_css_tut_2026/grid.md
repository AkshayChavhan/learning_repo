## CSS Grid properties

### 1. Parent properties (Grid container)

These properties are applied to the main container that holds the boxes.

| Property                | What it does                                         | Example (short)                                    |
| ----------------------- | ---------------------------------------------------- | -------------------------------------------------- |
| `display: grid`         | Activates CSS Grid.                                  | `display: grid;`                                   |
| `grid-template-columns` | Defines the number and width of columns.             | `grid-template-columns: 200px 1fr 1fr;`            |
| `grid-template-rows`    | Defines the number and height of rows.               | `grid-template-rows: 80px auto 60px;`              |
| `grid-template-areas`   | Creates named sections in your layout.               | `grid-template-areas: "header header" "side main";` |
| `grid-auto-columns`     | Sets the size of automatically created columns.      | `grid-auto-columns: 150px;`                        |
| `grid-auto-rows`        | Sets the size of automatically created rows.         | `grid-auto-rows: minmax(100px, auto);`             |
| `grid-auto-flow`        | Controls how items are automatically placed.         | `grid-auto-flow: row dense;`                       |
| `gap`                   | Adds spacing between rows and columns.               | `gap: 16px;` or `gap: 10px 20px;`                  |
| `row-gap`               | Adds spacing between rows.                           | `row-gap: 10px;`                                   |
| `column-gap`            | Adds spacing between columns.                        | `column-gap: 20px;`                                |
| `justify-items`         | Aligns items horizontally inside their grid cells.   | `justify-items: center;`                           |
| `align-items`           | Aligns items vertically inside their grid cells.     | `align-items: end;`                                |
| `place-items`           | Shorthand for `align-items` and `justify-items`.     | `place-items: center;`                             |
| `justify-content`       | Aligns the entire grid horizontally.                 | `justify-content: space-between;`                  |
| `align-content`         | Aligns the entire grid vertically.                   | `align-content: center;`                           |
| `place-content`         | Shorthand for `align-content` and `justify-content`. | `place-content: center;`                           |

### 2. Child properties (Grid items)

These properties are applied to individual boxes inside the grid.

| Property       | What it does                                                     | Example (short)                                     |
| -------------- | ---------------------------------------------------------------- | --------------------------------------------------- |
| `grid-column`  | Controls which columns an item occupies.                         | `grid-column: 1 / 3;` or `grid-column: span 2;`     |
| `grid-row`     | Controls which rows an item occupies.                            | `grid-row: 2 / 4;` or `grid-row: span 2;`           |
| `grid-area`    | Assigns an item to a named area or specifies its grid placement. | `grid-area: header;` or `grid-area: 1 / 1 / 2 / 3;` |
| `justify-self` | Aligns one item horizontally inside its cell.                    | `justify-self: end;`                                |
| `align-self`   | Aligns one item vertically inside its cell.                      | `align-self: start;`                                |
| `place-self`   | Shorthand for `align-self` and `justify-self`.                   | `place-self: center;`                               |
| `order`        | Changes the visual order of an item.                             | `order: -1;` (moves item first)                     |

## Quick comparison: Flexbox vs Grid

| Flexbox           | CSS Grid                                |
| ----------------- | --------------------------------------- |
| `display: flex`   | `display: grid`                         |
| `flex-direction`  | `grid-auto-flow`                        |
| `flex-wrap`       | `grid-template-columns` with `auto-fit` |
| `justify-content` | `justify-content`                       |
| `align-items`     | `align-items`                           |
| `align-self`      | `align-self`                            |
| `gap`             | `gap`                                   |
| `order`           | `order`                                 |

## Grid Template Areas — Layout Example

![CSS Grid Layout Example using grid-template-areas](grid_layout_example.png)




