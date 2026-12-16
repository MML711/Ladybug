import React, { useMemo } from "react";
import Chart from "react-google-charts";

import { Card, CardHeader, CardBody } from "reactstrap";
import EmptyState from "../EmptyState";
import { TYPES, PRIORITIES, STATUSES } from "../Forms/TicketFields";
import "./Charts.css";

// Height of the card body, so loading, empty and filled cards line up.
const BODY_HEIGHT = "310px";
const PIE_HEIGHT = "170px";

// Each value keeps its colour wherever it appears, so "bug" is always the
// same orange. Priority is an ordered scale, so it runs light to dark in one
// hue. Checked for colour blindness with a palette validator; the legend
// spells out every value and count, so colour is never the only clue.
const CATEGORICAL = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"];
const ORDINAL = ["#84b9f3", "#338ced", "#1b64be", "#0e3d7e"];
const UNKNOWN = "#8898aa";

const FIELDS = {
  type: { values: TYPES, colors: CATEGORICAL },
  priority: { values: PRIORITIES, colors: ORDINAL },
  status: { values: STATUSES, colors: CATEGORICAL },
};

const capitalize = (s) =>
  typeof s === "string" ? s.charAt(0).toUpperCase() + s.slice(1) : "";

// A donut chart of the signed-in user's tickets, counted by one field
// (focus is "type", "priority" or "status").
function TicketsPieChart({ focus, userTickets }) {
  // Every known value in its usual order, with its count and colour, then
  // any value the app doesn't know (older data) in grey.
  const rows = useMemo(() => {
    const { values = [], colors = CATEGORICAL } = FIELDS[focus] || {};
    const counts = {};
    (Array.isArray(userTickets) ? userTickets : []).forEach((ticket) => {
      counts[ticket[focus]] = (counts[ticket[focus]] || 0) + 1;
    });

    const known = values.map((value, i) => ({
      value,
      count: counts[value] || 0,
      color: colors[i % colors.length],
    }));
    const unknown = Object.keys(counts)
      .filter((value) => !values.includes(value))
      .map((value) => ({ value, count: counts[value], color: UNKNOWN }));

    return [...known, ...unknown];
  }, [userTickets, focus]);

  const slices = rows.filter((row) => row.count > 0);
  const total = slices.reduce((sum, row) => sum + row.count, 0);

  let body;
  if (!userTickets) {
    // Still loading: keep the card's height so the page doesn't jump.
    body = <div style={{ height: BODY_HEIGHT }} />;
  } else if (total === 0) {
    body = (
      <EmptyState
        icon="ni ni-chart-pie-35"
        style={{
          height: BODY_HEIGHT,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        Your tickets will be counted here once you open some.
      </EmptyState>
    );
  } else {
    body = (
      <div style={{ minHeight: BODY_HEIGHT }}>
        <div className="pie-chart">
          <Chart
            chartType="PieChart"
            width="100%"
            height={PIE_HEIGHT}
            loader={<div style={{ height: PIE_HEIGHT }} />}
            data={[
              [capitalize(focus), "Tickets"],
              ...slices.map((row) => [capitalize(row.value), row.count]),
            ]}
            options={{
              pieHole: 0.62,
              pieSliceText: "none",
              legend: "none",
              colors: slices.map((row) => row.color),
              pieSliceBorderColor: "#ffffff",
              backgroundColor: "transparent",
              chartArea: { left: 0, top: 0, width: "100%", height: "100%" },
              fontName: "Open Sans",
              tooltip: { text: "both", textStyle: { fontSize: 13 } },
            }}
          />
          <div className="pie-chart-total" aria-hidden="true">
            <span className="pie-chart-total-number">{total}</span>
            <span className="pie-chart-total-label">
              {total === 1 ? "ticket" : "tickets"}
            </span>
          </div>
        </div>

        <ul className="pie-chart-legend" aria-label={`Tickets by ${focus}`}>
          {rows.map((row) => (
            <li
              key={row.value}
              className={row.count === 0 ? "is-empty" : undefined}
            >
              <span
                className="pie-chart-swatch"
                style={{ backgroundColor: row.color }}
              />
              <span className="pie-chart-label">{capitalize(row.value)}</span>
              <span className="pie-chart-count">{row.count}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <Card className="shadow h-100">
      <CardHeader className="bg-transparent">
        <h3 className="mb-0">Tickets by {focus}</h3>
      </CardHeader>
      <CardBody>{body}</CardBody>
    </Card>
  );
}

export default TicketsPieChart;
