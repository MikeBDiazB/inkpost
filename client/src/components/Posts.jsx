import { useFetch } from "../hooks/useFetch";
import PostItem from "./PostItem";
import Status from "./Status";

const Posts = ({ path }) => {
  const { data: posts, loading, error } = useFetch(path);

  if (loading) return <Status>Loading posts...</Status>;
  if (error) return <Status error>{error.message}</Status>;
  if (!posts.length) return <Status>No posts here yet.</Status>;

  return (
    <section className="posts">
      <div className="container posts__container">
        {posts.map((post) => <PostItem key={post._id} post={post} />)}
      </div>
    </section>
  );
};

export default Posts;
