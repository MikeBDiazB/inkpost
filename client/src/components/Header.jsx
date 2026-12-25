import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FaBars } from "react-icons/fa";
import { AiOutlineClose } from "react-icons/ai";
import Logo from "../assets/logo.png";
import { useUser } from "../context/userContext";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useUser();
  const close = () => setIsOpen(false);

  const links = user
    ? [["/dashboard", "My Posts"], ["/create", "Create Post"], ["/authors", "Authors"], ["/profile", user.name]]
    : [["/authors", "Authors"], ["/login", "Login"], ["/register", "Register"]];

  return (
    <nav>
      <div className="container nav__container">
        <Link to="/" className="nav__logo" onClick={close}>
          <img src={Logo} alt="Blogspot, home" />
        </Link>

        <ul className={`nav__menu ${isOpen ? "open" : ""}`} id="menu">
          {links.map(([to, label]) => (
            <li key={to}>
              <NavLink to={to} onClick={close}>{label}</NavLink>
            </li>
          ))}
          {user && (
            <li>
              <Link to="/" onClick={() => { close(); logout(); }}>Logout</Link>
            </li>
          )}
        </ul>

        <button
          className="nav__toggle-btn"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="menu"
        >
          {isOpen ? <AiOutlineClose /> : <FaBars />}
        </button>
      </div>
    </nav>
  );
};

export default Header;
