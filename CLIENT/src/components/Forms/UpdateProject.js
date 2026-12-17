import React, { useState } from "react";

import {
  Container,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
} from "reactstrap";
import API from "../../utils/API";
import PeoplePicker, { toPeople } from "./PeoplePicker";

const UpdateProject = (props) => {
  // Read once, when the form opens (a function, so later renders don't
  // read the props again).
  const [values, setValues] = useState(() => ({
    name: props.projectData.name,
    description: props.projectData.description || "",
    team: props.projectTeam,
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  // The API saves the project and its new team together. It used to clear
  // the team and add each person back, so a failure part-way left the
  // project with part of its team, or none.
  async function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await API.updateProject(props.projectData.id, values);

      // On failure the form stays open, so the changes aren't lost.
      if (!response.ok) {
        const { msg } = await response.json().catch(() => ({}));
        alert(msg || "Couldn't save the project");
        return;
      }

      // Forgetting the project reloads the list; closing unmounts the form.
      props.resetProjectId();
      props.toggle();
    } catch (err) {
      alert("Couldn't reach the server. Your changes weren't saved.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (values.team) {
    return (
      <Container fluid>
        <Form onSubmit={submit}>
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
          <FormGroup>
            <Label>Team Members</Label>
            <PeoplePicker
              id="team"
              label="Team members"
              people={toPeople(props.allUsers)}
              selected={values.team}
              onChange={(team) => setValues((v) => ({ ...v, team }))}
              emptyText="There's no one to add yet."
            />
          </FormGroup>

          <Button color="success" type="submit" disabled={isSubmitting}>
            Submit
          </Button>
        </Form>
      </Container>
    );
  } else {
    return <span>Loading...</span>;
  }
};

export default UpdateProject;