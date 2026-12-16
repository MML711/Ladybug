import "./Forms.css";

// Picks several people at once (a project's team, a ticket's assignees) with
// a checkbox each. It replaces <select multiple>, which needs Ctrl or Shift
// held down on a computer to pick more than one.
//
// people: [{ id, name, detail }]; selected: the ids that are ticked;
// onChange receives the new list of ids; label names the list for screen
// readers.
const PeoplePicker = ({ id, label, people, selected, onChange, emptyText }) => {
  const isSelected = (personId) =>
    selected.some((s) => String(s) === String(personId));

  const toggle = (personId) =>
    onChange(
      isSelected(personId)
        ? selected.filter((s) => String(s) !== String(personId))
        : [...selected, personId]
    );

  if (people.length === 0) {
    return <p className="text-muted text-sm mb-0">{emptyText}</p>;
  }

  return (
    <>
      <div className="people-picker" id={id} role="group" aria-label={label}>
        {people.map((person) => (
          <label
            key={person.id}
            className={`people-picker-item ${
              isSelected(person.id) ? "is-selected" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={isSelected(person.id)}
              onChange={() => toggle(person.id)}
            />
            <span className="d-block" style={{ minWidth: 0 }}>
              <span className="d-block text-sm text-dark font-weight-bold">
                {person.name}
              </span>
              {person.detail && (
                <span className="d-block text-xs text-muted text-truncate">
                  {person.detail}
                </span>
              )}
            </span>
          </label>
        ))}
      </div>
      <small className="text-muted">
        {selected.length === 0 ? "No one picked" : `${selected.length} picked`}
      </small>
    </>
  );
};

// The API's user rows, for the picker: name, with the email underneath.
export const toPeople = (users, idKey = "id") =>
  (users || []).map((user) => ({
    id: user[idKey],
    name: `${user.first_name} ${user.last_name}`,
    detail: user.email,
  }));

export default PeoplePicker;
