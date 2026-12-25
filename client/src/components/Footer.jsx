import { Link } from "react-router-dom";
import { CATEGORIES } from "../categories";

const Footer = () => (
  <footer>
    <ul className="footer__categories">
      {CATEGORIES.map((category) => (
        <li key={category}>
          <Link to={`/posts/categories/${category}`}>{category}</Link>
        </li>
      ))}
    </ul>
    <div className="footer__copyright">
      <small>All Rights Reserved &copy; Copyright, Mike &amp; Albert</small>
    </div>
  </footer>
);

export default Footer;
