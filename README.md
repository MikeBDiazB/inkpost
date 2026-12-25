# Inkpost

A blog platform where anyone can sign up, write and manage their own posts. Built with the MERN stack: MongoDB, Express, React and Node.

**[Try the live demo](https://inkpost-phi.vercel.app)**. You can sign up and write: only you see it, and it is deleted after 24 hours.

![Home page with a grid of illustrated posts](docs/home.png)

## What it does

- **Accounts:** register, log in, change your details, password and photo
- **Posts:** write, edit and delete, each with an image and a category
- **Browsing:** by category, by author or everything at once
- **My Posts:** one place to manage what you have published
- **Phones:** every page works at 390 px wide

![The home page, the menu and My Posts on a phone](docs/mobile.png)

## Run it

You need Node 20.19 or later and a MongoDB database, local or on Atlas.

```sh
npm run setup
cp server/.env.example server/.env   # then fill in MONGODB_URI and JWT_SECRET
npm run seed                         # optional: sample authors and posts
npm run dev                          # web on http://localhost:5173
```

After the seed you can log in as `lena@example.com` with the password `inkpost`. Those accounts are for trying the app locally, not for a public site.

To run it as in production, use `npm run build` and `npm start`: one server delivers the API and the website.

## Put a demo online

The project is ready for Vercel. Import the repository and set three variables:

| Variable | Value |
|---|---|
| `MONGODB_URI` | The address of an empty MongoDB database |
| `JWT_SECRET` | A long random text |
| `DEMO` | `true` |

With `DEMO=true` the sample posts are added on the first visit. What a visitor creates is seen only by them and deleted after 24 hours.

## How it's built

```
client/   React 19, React Router, Vite
server/   Express, Mongoose, JSON Web Tokens
```

| Method | Address | Who |
|---|---|---|
| POST | `/api/users/register`, `/api/users/login` | Anyone |
| GET | `/api/users`, `/api/users/:id` | Anyone |
| GET, PATCH | `/api/users/me` | Logged in |
| POST | `/api/users/me/avatar` | Logged in |
| GET | `/api/posts`, `/api/posts/:id` | Anyone |
| GET | `/api/posts/categories/:category`, `/api/posts/users/:id` | Anyone |
| GET | `/api/images/:id` | Anyone |
| POST | `/api/posts` | Logged in |
| PATCH, DELETE | `/api/posts/:id` | The author |

A few decisions worth knowing:

- Passwords are hashed with bcrypt and never leave the server. Emails are not public either.
- Only the author can change a post. The server checks it, not just the buttons.
- An image is accepted by its content, not by its name. Images live in the database, so the app needs no disk, and they are deleted with their post.
- Posts are shown as plain text, so nobody can publish code that runs in a reader's browser.

## Tests

```sh
npm test
```

They run the API against a MongoDB on your machine, in a separate database that is emptied at the end. Set `TEST_MONGODB_URI` to use another one.

## Who made it

[Mike Díaz](https://github.com/MikeBDiazB) and Alberto Codoñer started it in 2025, under the name Blogspot. Mike finished it in December 2026, using Claude.

Apache 2.0 license.
