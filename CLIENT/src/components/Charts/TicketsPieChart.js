import React, { useMemo } from "react";
import Chart from "react-google-charts";

import { Card, CardHeader, CardBody } from "reactstrap";
import EmptyState from "../EmptyState";

const CHART_HEIGHT = "260px";

const capitalize = (s) =>
  typeof s === "string" ? s.charAt(0).toUpperCase() + s.slice(1) : "";

// A pie chart of the signed-in user's tickets, counted by one field
// (focus is "type", "priority" or "status").
function TicketsPieChart({ focus, userTickets }) {
  // [["Bug", 3], ["Feature", 1], ...]
  const counts = useMemo(() => {
    const map = {};
    (Array.isArray(userTickets) ? userTickets : []).forEach((ticket) => {
      const key = capitalize(ticket[focus]);
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map);
  }, [userTickets, focus]);

  let body;
  if (!userTickets) {
    // Still loading: keep the card's height so the page doesn't jump.
    body = <div style={{ height: CHART_HEIGHT }} />;
  } else if (counts.length === 0) {
    body = (
      <EmptyState
        icon="ni ni-chart-pie-35"
        style={{
          height: CHART_HEIGHT,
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
      <Chart
        chartType="PieChart"
        width="100%"
        height={CHART_HEIGHT}
        loader={<div style={{ height: CHART_HEIGHT }} />}
        data={[[capitalize(focus), "Tickets"], ...counts]}
      />
    );
  }

  return (
    <Card className="shadow">
      <CardHeader className="bg-transparent">
        <h3 className="mb-0">Tickets by {focus}</h3>
      </CardHeader>
      <CardBody>{body}</CardBody>
    </Card>
  );
}

export default TicketsPieChart;
