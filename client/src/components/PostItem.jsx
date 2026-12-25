import { Link } from "react-router-dom";
import { imageUrl } from "../api";
import PostAuthor from "./PostAuthor";

const shorten = (text, length) => (text.length > length ? `${text.slice(0, length).trimEnd()}...` : text);

const PostItem = ({ post }) => (
  <article className="post">
    <Link to={`/posts/${post._id}`} className="post__link">
      <div className="post__thumbnail">
        <img src={imageUrl(post.thumbnail)} alt="" loading="lazy" />
      </div>
      <h3>{shorten(post.title, 60)}</h3>
    </Link>
    <p>{shorten(post.description, 145)}</p>
    <div className="post__footer">
      <PostAuthor author={post.creator} date={post.createdAt} />
      <Link to={`/posts/categories/${post.category}`} className="btn category">{post.category}</Link>
    </div>
  </article>
);

export default PostItem;
