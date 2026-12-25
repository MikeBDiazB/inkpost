import { Navigate, useNavigate, useParams } from "react-router-dom";
import PostForm from "../components/PostForm";
import Status from "../components/Status";
import { useUser } from "../context/userContext";
import { useFetch } from "../hooks/useFetch";

const EditPost = () => {
  const { id } = useParams();
  const { user, authRequest } = useUser();
  const navigate = useNavigate();
  const { data: post, loading, error } = useFetch(`/posts/${id}`);

  if (loading) return <Status>Loading post...</Status>;
  if (error) return <Status error>{error.message}</Status>;
  if (post.creator._id !== user.id) return <Navigate to={`/posts/${id}`} replace />;

  const edit = async (form) => {
    if (!form.get("thumbnail").size) form.delete("thumbnail");
    await authRequest(`/posts/${id}`, { method: "PATCH", body: form });
    navigate(`/posts/${id}`);
  };

  return <PostForm title="Edit Post" submitLabel="Save changes" action={edit} post={post} />;
};

export default EditPost;
