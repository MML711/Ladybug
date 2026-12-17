import moment from "moment";

// When something happened, as "3 days ago", with the exact date and time on
// hover ("14 Dec 2026, 3:05 pm"). Screen readers and copy-paste get the exact
// time from the <time> element.
const RelativeTime = ({ value }) => {
  const time = moment(value);
  if (!value || !time.isValid()) return null;

  return (
    <time dateTime={time.toISOString()} title={time.format("D MMM YYYY, h:mm a")}>
      {time.fromNow()}
    </time>
  );
};

export default RelativeTime;
