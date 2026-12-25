import { useParams } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import Posts from "../components/Posts";

const CategoryPosts = () => {
  const { category } = useParams();
  return (
    <>
      <PageTitle>{category}</PageTitle>
      <Posts path={`/posts/categories/${encodeURIComponent(category)}`} />
    </>
  );
};

export default CategoryPosts;
