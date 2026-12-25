import { useRef, useState } from "react";
import { useUser } from "../context/userContext";

const DeletePost = ({ post, onDeleted }) => {
  const dialog = useRef(null);
  const [error, setError] = useState("");
  const { authRequest } = useUser();

  const remove = async () => {
    try {
      await authRequest(`/posts/${post._id}`, { method: "DELETE" });
      dialog.current?.close();
      onDeleted(post._id);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <button className="btn sm danger" onClick={() => dialog.current.showModal()}>Delete</button>
      <dialog ref={dialog} className="dialog" onClose={() => setError("")}>
        <h3>Delete this post?</h3>
        <p>&ldquo;{post.title}&rdquo; and its image will be gone for good.</p>
        {error && <p className="form__error" role="alert">{error}</p>}
        <div className="dialog__buttons">
          <button className="btn sm" onClick={() => dialog.current.close()}>Keep it</button>
          <button className="btn sm danger" onClick={remove}>Delete</button>
        </div>
      </dialog>
    </>
  );
};

export default DeletePost;
