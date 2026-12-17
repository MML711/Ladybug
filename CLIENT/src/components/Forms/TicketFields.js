import { Row, Col, FormGroup, Label, Input } from "reactstrap";
import PeoplePicker, { toPeople } from "./PeoplePicker";

export const TYPES = ["issue", "bug", "error", "feature request", "other"];
export const PRIORITIES = ["low", "medium", "high", "immediate"];
export const STATUSES = [
  "new",
  "open",
  "in progress",
  "resolved",
  "additional info required",
];

// The fields of the New Ticket and Edit Ticket forms. values, errors,
// handleChange and setFields come from useForm; team is the project's team,
// the people a ticket can be assigned to.
const TicketFields = ({ values, errors, handleChange, setFields, team }) => (
  <>
    <FormGroup>
      <Label for="title">Title</Label>
      <Input
        id="title"
        type="text"
        name="title"
        placeholder="What's wrong, or what's needed?"
        maxLength={255}
        value={values.title}
        onChange={handleChange}
      />
      {errors.title && (
        <div style={{ fontSize: 12, color: "red" }}>{errors.title}</div>
      )}
    </FormGroup>

    <FormGroup>
      <Label for="ticketDescription">Description</Label>
      <Input
        type="textarea"
        name="description"
        id="ticketDescription"
        placeholder="Steps to reproduce, what you expected, what happened"
        value={values.description}
        onChange={handleChange}
        rows="4"
      />
    </FormGroup>

    <Row>
      <Col sm="6">
        <FormGroup>
          <Label for="type">Type</Label>
          <Input
            type="select"
            name="type"
            id="type"
            value={values.type}
            onChange={handleChange}
          >
            {TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </Input>
        </FormGroup>
      </Col>
      <Col sm="6">
        <FormGroup>
          <Label for="priority">Priority</Label>
          <Input
            type="select"
            name="priority"
            id="priority"
            value={values.priority}
            onChange={handleChange}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </Input>
        </FormGroup>
      </Col>
      <Col sm="6">
        <FormGroup>
          <Label for="status">Status</Label>
          <Input
            type="select"
            name="status"
            id="status"
            value={values.status}
            onChange={handleChange}
          >
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </Input>
        </FormGroup>
      </Col>
      <Col sm="6">
        <FormGroup>
          <Label for="timeEstimate">Time estimate (hours)</Label>
          <Input
            type="number"
            min="0"
            step="0.5"
            name="timeEstimate"
            id="timeEstimate"
            value={values.timeEstimate}
            onChange={handleChange}
          />
        </FormGroup>
      </Col>
    </Row>

    <FormGroup>
      <Label>Assigned to</Label>
      <PeoplePicker
        id="assignees"
        label="Assigned to"
        people={toPeople(team, "user_id")}
        selected={values.assignees}
        onChange={(assignees) => setFields({ assignees })}
        emptyText="Add people to this project's team first; then they can be assigned."
      />
    </FormGroup>
  </>
);

export default TicketFields;
