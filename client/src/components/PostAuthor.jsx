import { Link } from "react-router-dom";
import Avatar from "./Avatar";

const UNITS = [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]];
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const timeAgo = (date) => {
  const seconds = (Date.now() - new Date(date)) / 1000;
  const unit = UNITS.find(([, size]) => seconds >= size);
  return unit ? relative.format(-Math.floor(seconds / unit[1]), unit[0]) : "just now";
};

const PostAuthor = ({ author, date }) => (
  <Link to={`/posts/users/${author._id}`} className="post__author">
    <Avatar user={author} />
    <div>
      <h5>By: {author.name}</h5>
      <small>{timeAgo(date)}</small>
    </div>
  </Link>
);

export default PostAuthor;
