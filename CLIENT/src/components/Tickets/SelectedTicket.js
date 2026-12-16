import React, { useState } from "react";
import {
  Card,
  CardHeader,
  Row,
  Col,
  CardTitle,
  CardText,
  Button,
  List,
  Form,
  Input,
} from "reactstrap";
import moment from "moment";
import API from "../../utils/API";
import { getUserId, isManager } from "../../utils/currentUser";
import EmptyState from "../EmptyState";

export default function SelectedTicket({
  hasTickets,
  selectedTicket,
  assignedDevs,
  comments,
  setComments,
}) {
  const canManage = isManager();
  const userId = getUserId();
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCommentChange = (e) => {
    let { value } = e.target;

    setComment(value);
  };

  const deleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;

    try {
      const response = await API.deleteComment(selectedTicket.id, commentId);

      if (!response.ok) {
        const { msg } = await response.json().catch(() => ({}));
        alert(msg || "Couldn't delete the comment");
        return;
      }

      const comments = await API.getTicketComments(selectedTicket.id);
      setComments(comments);
    } catch (err) {
      console.log("Error deleting comment", err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    const text = comment.trim();
    if (!text || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await API.createComment(selectedTicket.id, {
        comment: text,
      });

      // On failure, keep the text so it isn't lost.
      if (!response.ok) {
        const { msg } = await response.json().catch(() => ({}));
        alert(msg || "Couldn't post the comment");
        return;
      }

      setComment("");
      setComments(await API.getTicketComments(selectedTicket.id));
    } catch (err) {
      alert("Couldn't reach the server. Your comment wasn't posted.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Card className="shadow">
        <CardHeader>
          <h3 className="mb-0">Ticket details</h3>
        </CardHeader>
        {Object.keys(selectedTicket).length === 0 ? (
          <EmptyState icon="ni ni-single-copy-04">
            {hasTickets
              ? "Select a ticket above to see its details and comments."
              : "A ticket's details and comments show here once the project has tickets."}
          </EmptyState>
        ) : (
          <>
            <Row className=" p-2">
              <Col xl="6" className="mt-3">
                <Card className="shadow p-4">
                  <Row className=" mb-2">
                    <Col md="3">
                      <h6 className="text-muted text-uppercase">
                        Ticket Title
                      </h6>
                      <h2 className="text-primary mb-1">
                        {selectedTicket.title}
                      </h2>
                    </Col>
                    <Col md="3">
                      <h6 className="text-muted text-uppercase">Author</h6>
                      <p color="primary" className="mb-3">
                        {selectedTicket.first_name} {selectedTicket.last_name}
                      </p>
                    </Col>
                    <Col md="6">
                      <h6 className="text-muted text-uppercase">Description</h6>
                      <p>{selectedTicket.description}</p>
                    </Col>
                  </Row>

                  <Row className="mb-2">
                    <Col md="3" sm="3" xs="3">
                      <h6 className="text-muted text-uppercase">Status</h6>
                      <span className="mr-1 mb-2 badge badge-primary badge-pill">
                        {selectedTicket.status}
                      </span>
                    </Col>
                    <Col md="3" sm="3" xs="3">
                      <h6 className="text-muted text-uppercase">Priority</h6>
                      <span className="mr-1 mb-2 badge badge-primary badge-pill">
                        {selectedTicket.priority}
                      </span>
                    </Col>
                    <Col md="3" sm="3" xs="3">
                      <h6 className="text-muted text-uppercase">Type</h6>
                      <span className="mr-1 mb-2 badge badge-primary badge-pill">
                        {selectedTicket.type}
                      </span>
                    </Col>

                    <Col md="3">
                      <h6 className="text-muted text-uppercase">
                        Time Estimate (Hours)
                      </h6>
                      <span>
                        {Number(selectedTicket.time_estimate) > 0
                          ? Number(selectedTicket.time_estimate)
                          : "Not estimated"}
                      </span>
                    </Col>
                  </Row>
                  <hr className="pt-0" />
                  <h6 className="text-muted text-uppercase">Assigned to</h6>
                  <List type="unstyled">
                    {assignedDevs?.length > 0 ? (
                      assignedDevs.map((dev) => (
                        <li key={dev.user_id}>
                          {dev.first_name} {dev.last_name}
                        </li>
                      ))
                    ) : (
                      <li className="text-muted">No one yet</li>
                    )}
                  </List>
                </Card>
              </Col>
              <Col xl="6" className="mt-3">
                <Card className="shadow">
                  <CardHeader className="mb-3">
                    <h4>Comments</h4>
                  </CardHeader>
                  {comments?.length > 0 ? (
                    comments.map((comment) => {
                      return (
                        <Card body className="shadow m-1" key={comment.id}>
                          <CardTitle tag="h5">
                            <Row className="justify-content-between mx-1 mb-0">
                              <div>
                                <span id={comment.author_id} className="">
                                  {comment.first_name} {comment.last_name} -{" "}
                                </span>
                                <span className="h6">
                                  {moment(comment.created_at).format(
                                    "D MMM YYYY, h:mm a"
                                  )}
                                </span>{" "}
                              </div>

                              {(canManage || comment.author_id === userId) && (
                                <Button
                                  className="p-1 bg-none"
                                  color="danger"
                                  size="sm"
                                  onClick={() => {
                                    deleteComment(comment.id);
                                  }}
                                  aria-label="Delete comment"
                                  title="Delete comment"
                                >
                                  <i className="fas fa-trash-alt"></i>
                                </Button>
                              )}
                            </Row>
                          </CardTitle>
                          <CardText className="ml-1">
                            {comment.comment}
                          </CardText>
                        </Card>
                      );
                    })
                  ) : (
                    <p className="text-muted text-sm mx-3 mb-0">
                      No comments yet.
                    </p>
                  )}
                  <Row className="m-3">
                    <Form
                      className="input-group"
                      onSubmit={handleCommentSubmit}
                    >
                      <Input
                        id="comment"
                        type="text"
                        name="comment"
                        placeholder="Write a comment"
                        aria-label="Write a comment"
                        value={comment}
                        onChange={handleCommentChange}
                      />
                      <div className="input-group-append">
                        <Button
                          type="submit"
                          color="primary"
                          disabled={isSubmitting || !comment.trim()}
                        >
                          Comment
                        </Button>
                      </div>
                    </Form>
                  </Row>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Card>
    </>
  );
}