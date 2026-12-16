import React, { useState } from "react";
import useForm from "./useForm";
import validate from "../../utils/formValidation/ticketValidation";
import { useParams } from "react-router-dom";
import { Container, Form, Button } from "reactstrap";
import TicketFields from "./TicketFields";
import API from "../../utils/API";

const CreateTicket = (props) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const projectId = useParams().id;

  const initialTicketValues = {
    title: "",
    description: "",
    assignees: [],
    priority: "low",
    type: "issue",
    status: "new",
    timeEstimate: 0,
  };

  const { handleChange, setFields, handleSubmit, values, errors } = useForm(
    submit,
    initialTicketValues,
    validate
  );

  async function submit() {
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await API.createTicket(projectId, values);
      const created = await response.json().catch(() => ({}));

      // On failure the form stays open, so nothing typed is lost.
      if (!response.ok) {
        alert(created.msg || "Couldn't create the ticket");
        return;
      }

      await Promise.all(
        values.assignees.map((devId) =>
          API.createDevAssignment(created.id, { devId })
        )
      );

      props.setProjectTickets(await API.getProjectTickets(projectId));

      // Closing unmounts the form, so it starts afresh next time it opens.
      props.toggle();
    } catch (err) {
      alert("Couldn't reach the server. The ticket wasn't created.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Container fluid>
      <Form onSubmit={handleSubmit}>
        <TicketFields
          values={values}
          errors={errors}
          handleChange={handleChange}
          setFields={setFields}
          team={props.team}
        />

        <Button color="success" type="submit" disabled={isSubmitting}>
          Submit
        </Button>
      </Form>
    </Container>
  );
};

export default CreateTicket;