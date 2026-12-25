import { useEffect, useState } from "react";
import { FaEdit } from "react-icons/fa";
import Avatar from "../components/Avatar";
import Field from "../components/Field";
import Form from "../components/Form";
import Status from "../components/Status";
import { useUser } from "../context/userContext";

const UserProfile = () => {
  const { user, authRequest, updateUser } = useUser();
  const [email, setEmail] = useState(null);
  const [notice, setNotice] = useState({ text: "", error: false });
  const [saves, setSaves] = useState(0); // Gives the form a new key after each save, which clears the passwords.

  useEffect(() => {
    let current = true;
    authRequest("/users/me")
      .then((me) => current && setEmail(me.email))
      .catch((error) => current && setNotice({ text: error.message, error: true }));
    return () => {
      current = false;
    };
  }, [authRequest]);

  const changeAvatar = async (event) => {
    const [avatar] = event.target.files;
    if (!avatar) return;
    const body = new FormData();
    body.append("avatar", avatar);
    try {
      updateUser(await authRequest("/users/me/avatar", { method: "POST", body }));
      setNotice({ text: "Photo updated.", error: false });
    } catch (error) {
      setNotice({ text: error.message, error: true });
    }
  };

  const save = async (form) => {
    setNotice({ text: "", error: false });
    const me = await authRequest("/users/me", { method: "PATCH", body: Object.fromEntries(form) });
    updateUser({ name: me.name });
    setEmail(me.email);
    setSaves((count) => count + 1);
    setNotice({ text: "Profile saved.", error: false });
  };

  if (email === null) return <Status error={notice.error}>{notice.text || "Loading your profile..."}</Status>;
  return (
    <>
      <section className="profile container">
        <label className="profile__avatar">
          <Avatar user={user} className="huge" />
          <span className="profile__edit"><FaEdit aria-hidden="true" /></span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={changeAvatar} aria-label="Change your photo" />
        </label>
        <h1>{user.name}</h1>
        {notice.text && <p className={notice.error ? "form__error" : "form__success"} role="status">{notice.text}</p>}
      </section>
      <Form key={saves} title="Your details" submitLabel="Save changes" action={save}>
        <Field label="Full name" name="name" defaultValue={user.name} autoComplete="name" maxLength={60} required />
        <Field label="Email" type="email" name="email" defaultValue={email} autoComplete="email" required />
        <Field label="New password (optional)" type="password" name="newPassword" autoComplete="new-password" minLength={6} />
        <Field label="Repeat the new password" type="password" name="confirmNewPassword" autoComplete="new-password" minLength={6} />
        <Field label="Current password" type="password" name="currentPassword" autoComplete="current-password" required />
      </Form>
    </>
  );
};

export default UserProfile;
