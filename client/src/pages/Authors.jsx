import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import PageTitle from "../components/PageTitle";
import Status from "../components/Status";
import { useFetch } from "../hooks/useFetch";

const Authors = () => {
  const { data: authors, loading, error } = useFetch("/users");

  if (loading) return <Status>Loading authors...</Status>;
  if (error) return <Status error>{error.message}</Status>;
  if (!authors.length) return <Status>No authors yet.</Status>;

  return (
    <>
      <PageTitle>Authors</PageTitle>
      <section className="authors container">
        {authors.map((author) => (
          <Link key={author._id} to={`/posts/users/${author._id}`} className="author">
            <Avatar user={author} className="large" />
            <div>
              <h4>{author.name}</h4>
              <p>{author.posts} {author.posts === 1 ? "post" : "posts"}</p>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
};

export default Authors;
