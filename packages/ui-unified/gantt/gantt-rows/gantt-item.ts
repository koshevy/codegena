/**
 * One row of a Gantt chart: a dated item or a group of them.
 */
export interface GanttItem {
  /**
   * Unique, also the row's anchor, so other pages can link to it.
   */
  readonly id: string;
  readonly name: string;
  readonly href?: string;

  /**
   * A deadline without a start begins at the chart's `plannedFrom` date.
   * A start without an end draws an open-ended bar that fades out.
   */
  readonly start?: Date;

  /**
   * Omit it for an item without a date, and say why in `note`.
   */
  readonly end?: Date;

  /**
   * When an overdue item is expected to end. Its bar extends in the overdue color.
   */
  readonly delayedTo?: Date;

  /**
   * Replaces the date of an item without one, such as "Never".
   */
  readonly note?: string;

  /**
   * Ids of the items this one follows. The chart draws an arrow from each of them.
   */
  readonly dependsOn?: readonly string[];

  /**
   * A group spans its children's dates.
   */
  readonly children?: readonly GanttItem[];
}
