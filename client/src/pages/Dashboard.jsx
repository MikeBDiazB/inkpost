import { useState } from "react";
import { Link } from "react-router-dom";
import { imageUrl } from "../api";
import DeletePost from "../components/DeletePost";
import PageTitle from "../components/PageTitle";
import Status from "../components/Status";
import { useUser } from "../context/userContext";
import { useFetch } from "../hooks/useFetch";

const Dashboard = () => {
  const { user } = useUser();
  const { data, loading, error } = useFetch(`/posts/users/${user.id}`);
  const [deleted, setDeleted] = useState([]);

  if (loading) return <Status>Loading your posts...</Status>;
  if (error) return <Status error>{error.message}</Status>;

  const posts = data.filter((post) => !deleted.includes(post._id));
  return (
    <>
      <PageTitle>My Posts</PageTitle>
      {posts.length ? (
        <section className="dashboard container">
          {posts.map((post) => (
            <article key={post._id} className="dashboard__post">
              <img src={imageUrl(post.thumbnail)} alt="" />
              <h4>{post.title}</h4>
              <div className="dashboard__actions">
                <Link to={`/posts/${post._id}`} className="btn sm">View</Link>
                <Link to={`/posts/${post._id}/edit`} className="btn sm primary">Edit</Link>
                <DeletePost post={post} onDeleted={(id) => setDeleted((ids) => [...ids, id])} />
              </div>
            </article>
          ))}
        </section>
      ) : (
        <Status>You have no posts yet. <Link to="/create" className="link">Write the first one</Link></Status>
      )}
    </>
  );
};

export default Dashboard;
