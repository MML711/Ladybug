import React, { useState, useEffect } from "react";
import API from "../../utils/API";
import Avatar from "../Avatar";
import "../../views/Tables.css";

const MAX_SHOWN = 4;

// A project's team as a row of small photos (or initials). Hover over one to
// see the name; past four people, the rest are counted ("+2").
const UsersCell = (props) => {
  const [projectUsers, setProjectUsers] = useState(null);

  useEffect(() => {
    let isRendered = true;

    API.getProjectUsers(props.projectId)
      .then((json) => {
        if (isRendered === true) setProjectUsers(json);
      })
      .catch((err) => console.error("Couldn't load the team:", err));

    return () => {
      isRendered = false;
    };
  }, [props.projectId, props.selectedProjectId]);

  if (!projectUsers) return null;

  if (projectUsers.length === 0) {
    return <span className="text-muted text-sm">No team yet</span>;
  }

  const shown = projectUsers.slice(0, MAX_SHOWN);
  const others = projectUsers.slice(MAX_SHOWN);

  return (
    <div className="team-avatars">
      {shown.map((user) => (
        <Avatar
          key={user.user_id}
          size="sm"
          src={user.profile_picture}
          firstName={user.first_name}
          lastName={user.last_name}
        />
      ))}
      {others.length > 0 && (
        <span
          className="avatar avatar-sm rounded-circle bg-secondary text-dark font-weight-bold"
          style={{ width: 36, height: 36, fontSize: 13 }}
          title={others.map((u) => `${u.first_name} ${u.last_name}`).join(", ")}
        >
          +{others.length}
        </span>
      )}
    </div>
  );
};

export default UsersCell;
