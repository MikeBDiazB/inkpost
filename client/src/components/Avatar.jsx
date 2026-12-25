import { imageUrl } from "../api";

const Avatar = ({ user, className = "" }) => (
  <div className={`avatar ${className}`}>
    {user.avatar ? <img src={imageUrl(user.avatar)} alt="" /> : <span aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>}
  </div>
);

export default Avatar;
