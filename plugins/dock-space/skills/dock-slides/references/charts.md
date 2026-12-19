# Numbers, charts, tables and flowcharts

Load when a slide carries a number, chart, table or process, or a chart's numbers or labels change.

`dock_slides_compose` takes `chart` and `table` on a layout whose `guide.family` matches. Otherwise:

- `dock_slides_upsert_table` / `dock_slides_upsert_chart` — when a slide needs a table or chart
  compose does not cover, or to change its data or look (`style`).
- `dock_slides_add_flowchart` — a process or flow, in place of boxes and arrows placed one by one.

A series of two or more source numbers is a chart, never bars or columns drawn from shapes: their
lengths stay put when a number changes. Draw a single source number in its own proportion (a bar
58% filled, a timeline cut at the real dates), and read the layout from the write's answer
([`dock-slides/edit`](edit.md), Answers).

**The chart type follows what the numbers say.** Two or more quantities compared, or one quantity
before and after (19 schools then 12), is a column or bar chart: never two circles, two areas or
two icons sized by value, which no one reads as a ratio. A change over time is a line or columns in
date order; a part of a whole is a 100% stacked bar, or a pie or doughnut only when its parts add up
to the whole; a ranking is horizontal bars, longest first.

A native chart's text is 10 pt until its `style.text` sets
`{element:"chartSpace", size:<16 or more>}`. Its value axis starts at zero,
and its data labels are rounded to the precision the point needs (87%, not 86.88).

A column or bar chart of one series takes `style`
`{legend:"none", chartTitle:"", gridlines:false, valAxis:false, dataLabels:"outsideEnd"}`: the
slide's title names it and each bar carries its value. Any other chart keeps the legend or axis that
names its series and values. In the same `style`, `colors` `[{series:0, point:2, color:"#C00000"}]`
highlights the one bar that matters, and on a dark slide `text` `[{element:"catAxis", color:"FFFFFF"}]`
colours an axis that is shown. A second chart on the slide is `chart:"new"`.

**One quantity, one unit, per slide.** Its title, body, chart labels, axis and a unit note
(單位：百萬) count it the same way, figures from the user or a file included. In a zh-TW or ja deck
that unit is never K, M or B: USD 35M is 35 under 單位：百萬美元, or 3,500 萬美元 (ja 3,500 万ドル)
with no unit note. Pick one form per slide and use it everywhere on it. A number of four or more
digits takes thousands separators (1,700), and its text box is at least 15% wider than the text, so
it never wraps in PowerPoint.

**A title that ranks or compares** says what the slide's own figures show, in the plan as on the
slide: read the values back before you write it.

Check each render: the title and text agree with the chart's order, values and unit, and no quantity
is written two ways on one slide (USD 35M beside 單位：百萬).

**A chart's numbers and data labels.** A label whose text was typed over keeps it when the numbers
change. Before you change them, read `dock_slides_read` `facets:["geometry"]`: each series'
`values`, and in `labels.points` each label set apart: its `index`, `text` and `delete`. A `text`
draws even beside `value: true`. The `chart` facet, `dock_slides_verify` and a write's `verified`
show no label text. `fmt` on `labels` or a point is a number format; with none or `srcLinked`, the
source's applies, which only the render shows. The read does not tell typed text from cell text.

Compare each `text` with its point's value as a reader sees it (unit, precision, sign, percentage):

- keep a comment, a label left blank (`text` empty or spaces, or `delete: true`), cell text, and any
  label of unclear origin;
- reset text that is the value written as the labels with no `text` draw it, when it should follow
  the data: `EditChart` `dataLabelText` `"series:<n>/point:<i>="`, empty after `=`, drops the typed
  text, so the value shows again;
- retype text that shows the value in another form (1,300 萬, 20%, −15): a text after `=` replaces it.

`patch` is a JSON string of one label (two labels, two `EditChart` ops), with the read's `asOfSeq`.
An empty text on a blank or cell label makes the value appear. A deleted or hidden label, and one in
a plot's own `labels.points`, takes no text, and refuses an atomic call whole. Never lay a text box
over a label or replace the whole file to fix one. Then read the geometry and render again: look at
each label you touched.
