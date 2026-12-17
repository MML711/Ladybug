import React, { useState, useEffect } from "react";

import {
  Container,
  Row,
  Col,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
} from "reactstrap";
import API from "../../utils/API";
import PeoplePicker, { toPeople } from "./PeoplePicker";

const CreateProject = (props) => {
  const [values, setValues] = useState({ name: "", description: "", team: [] });
  const [availableTeamMembers, setAvailableTeamMembers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  useEffect(() => {
    let isRendered = true;

    async function fetchUsers() {
      const users = await API.getUsers();
      if (isRendered === true) setAvailableTeamMembers(users);
    }

    fetchUsers();

    return () => {
      isRendered = false;
    };
  }, []);

  // The API saves the project and its team together, so a failure leaves
  // nothing half-made.
  async function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await API.createProject(values);

      // On failure the form stays open, so nothing typed is lost.
      if (!response.ok) {
        const { msg } = await response.json().catch(() => ({}));
        alert(msg || "Couldn't create the project");
        return;
      }

      // Closing unmounts the form and reloads the list of projects.
      props.toggle();
    } catch (err) {
      alert("Couldn't reach the server. The project wasn't created.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Container fluid>
      <Form onSubmit={submit}>
        <Row>
          <Col>
            <FormGroup>
              <Label
                htmlFor="name"
                className="lease-form-label mandatory-entry"
              >
                Project Name
              </Label>
              <Input
                id="name"
                type="text"
                name="name"
                className="lease-form-input"
                placeholder="Enter project name"
                value={values.name}
                onChange={handleChange}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="description">Project Description</Label>
              <Input
                type="textarea"
                name="description"
                id="description"
                placeholder="Enter description"
                value={values.description}
                onChange={handleChange}
                rows="5"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label>Team Members</Label>
              <PeoplePicker
                id="team"
                label="Team members"
                people={toPeople(availableTeamMembers)}
                selected={values.team}
                onChange={(team) => setValues((v) => ({ ...v, team }))}
                emptyText="There's no one to add yet."
              />
            </FormGroup>
          </Col>
        </Row>

        <Button color="success" type="submit" disabled={isSubmitting}>
          Submit
        </Button>
      </Form>
    </Container>
  );
};

export default CreateProject;