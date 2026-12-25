import { CATEGORIES } from "../categories";
import Form from "./Form";
import Field from "./Field";

const PostForm = ({ title, submitLabel, action, post }) => (
  <Form title={title} submitLabel={submitLabel} action={action}>
    <Field label="Title" name="title" defaultValue={post?.title} maxLength={120} required autoFocus />
    <Field label="Category" as="select" name="category" defaultValue={post?.category ?? "Uncategorized"}>
      {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
    </Field>
    <Field label="Post" as="textarea" name="description" rows={12} minLength={12} defaultValue={post?.description} required />
    <Field
      label={post ? "New image (optional, up to 2 MB)" : "Image (JPG, PNG or WebP, up to 2 MB)"}
      type="file"
      name="thumbnail"
      accept="image/jpeg,image/png,image/webp"
      required={!post}
    />
  </Form>
);

export default PostForm;
