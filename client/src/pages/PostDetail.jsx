import { Link, useNavigate, useParams } from "react-router-dom";
import { imageUrl } from "../api";
import DeletePost from "../components/DeletePost";
import PostAuthor from "../components/PostAuthor";
import Status from "../components/Status";
import { useUser } from "../context/userContext";
import { useFetch } from "../hooks/useFetch";

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useUser();
  const navigate = useNavigate();
  const { data: post, loading, error } = useFetch(`/posts/${id}`);

  if (loading) return <Status>Loading post...</Status>;
  if (error) return <Status error>{error.message}</Status>;

  return (
    <section className="post-detail">
      <div className="container">
        <div className="post-detail__header">
          <PostAuthor author={post.creator} date={post.createdAt} />
          {user?.id === post.creator._id && (
            <div className="post-detail__buttons">
              <Link to={`/posts/${id}/edit`} className="btn sm primary">Edit</Link>
              <DeletePost post={post} onDeleted={() => navigate("/")} />
            </div>
          )}
        </div>
        <h1>{post.title}</h1>
        <div className="post-detail__thumbnail">
          <img src={imageUrl(post.thumbnail)} alt="" />
        </div>
        <div className="post-detail__text">
          {post.description.split(/\n+/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
        <Link to={`/posts/categories/${post.category}`} className="btn category">{post.category}</Link>
      </div>
    </section>
  );
};

export default PostDetail;
