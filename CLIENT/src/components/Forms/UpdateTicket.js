import React, { useState, useMemo } from "react";
import useForm from "./useForm";
import validate from "../../utils/formValidation/ticketValidation";
import { useParams } from "react-router-dom";
import { Container, Form, Button } from "reactstrap";
import TicketFields from "./TicketFields";
import API from "../../utils/API";

const UpdateTicket = (props) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const projectId = useParams().id;

  const initialTicketValues = useMemo(() => {
    return {
      title: props.ticketData.title || "",
      description: props.ticketData.description || "",
      assignees: props.assignedDevs.map((dev) => dev.user_id) || [],
      priority: props.ticketData.priority || "low",
      type: props.ticketData.type || "issue",
      status: props.ticketData.status || "new",
      timeEstimate: props.ticketData.time_estimate || 0,
    };
  }, [
    props.ticketData.title,
    props.ticketData.description,
    props.assignedDevs,
    props.ticketData.priority,
    props.ticketData.type,
    props.ticketData.status,
    props.ticketData.time_estimate,
  ]);

  const { handleChange, setFields, handleSubmit, values, errors } = useForm(
    submit,
    initialTicketValues,
    validate
  );

  async function submit() {
    if (isSubmitting) return;

    setIsSubmitting(true);

    const ticketId = props.ticketData.id;

    try {
      const response = await API.updateTicket(projectId, ticketId, values);

      // On failure the form stays open, so the changes aren't lost.
      if (!response.ok) {
        const { msg } = await response.json().catch(() => ({}));
        alert(msg || "Couldn't save the ticket");
        return;
      }

      // Replace the assignees with the ones picked now.
      await API.removeAllDevAssignments(ticketId);
      await Promise.all(
        values.assignees.map((devId) =>
          API.createDevAssignment(ticketId, { devId })
        )
      );

      props.setProjectTickets(await API.getProjectTickets(projectId));

      // Closing unmounts the form, so it starts afresh next time it opens.
      props.toggle();
    } catch (err) {
      alert("Couldn't reach the server. Your changes weren't saved.");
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

export default UpdateTicket;