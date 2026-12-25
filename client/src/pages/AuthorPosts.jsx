import { useParams } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import Posts from "../components/Posts";
import Status from "../components/Status";
import { useFetch } from "../hooks/useFetch";

const AuthorPosts = () => {
  const { id } = useParams();
  const { data: author, error } = useFetch(`/users/${id}`);

  if (error) return <Status error>{error.message}</Status>;
  return (
    <>
      <PageTitle>{author ? `Posts by ${author.name}` : "Posts"}</PageTitle>
      <Posts path={`/posts/users/${id}`} />
    </>
  );
};

export default AuthorPosts;
