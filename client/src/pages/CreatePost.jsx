import { useNavigate } from "react-router-dom";
import PostForm from "../components/PostForm";
import { useUser } from "../context/userContext";

const CreatePost = () => {
  const { authRequest } = useUser();
  const navigate = useNavigate();

  const create = async (form) => {
    const post = await authRequest("/posts", { method: "POST", body: form });
    navigate(`/posts/${post._id}`);
  };

  return <PostForm title="Create Post" submitLabel="Publish" action={create} />;
};

export default CreatePost;
