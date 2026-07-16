# DevMap

**Try it live → [devmap-1.onrender.com](https://devmap-1.onrender.com)**

DevMap turns a topic you want to learn into a personalized, AI-generated learning roadmap — rendered as an interactive graph, backed by real video and article resources, and validated with quizzes that update your progress as you go.

You tell it *what* you want to learn, *how experienced* you already are, and *how much time* you have. It generates a step-by-step roadmap, attaches a hand-picked YouTube video and article to each subtopic, and lets you quiz yourself on any node. Pass the quiz and the node turns green; fall short and it turns yellow so you know where to focus.

> Hosted on Render's free tier, so the first load can take up to a minute while the services wake up.

## How it works

DevMap is three services that run side by side:

| Service | Stack | Responsibility |
|---|---|---|
| `frontend/` | React 19, Vite, Tailwind CSS 4, React Flow | Landing page, auth, dashboard, roadmap graph, quiz UI |
| `backend/` | Node, Express 5, MongoDB (Mongoose), JWT | Auth, roadmaps, quizzes, grading, persistence |
| `backend/aiml/` | Python, Flask, Groq | Roadmap generation, quiz generation, resource search |

All three are deployed: the UI at [devmap-1.onrender.com](https://devmap-1.onrender.com), the API at `devmap.onrender.com`, and the AI service at `devmap-2.onrender.com`. The UI talks only to the API; the API is the only thing that talks to the AI service.

The flow for generating a roadmap: the React app posts a topic/level/time to the Express API, which calls the Flask AI service. Flask prompts a Groq-hosted model for the roadmap structure, parses the JSON out of the response (retrying once if the model returns something malformed), then enriches every subtopic with a best-matching YouTube video and web article. Express flattens the result into ordered steps, saves it to MongoDB, and returns a graph the frontend renders with React Flow.

Quizzes follow the same path — Flask generates questions, Express grades the submission, records the attempt, and writes the pass/fail back onto the corresponding roadmap node. The pass threshold is 70%. Every question a user gets wrong contributes its subtopic label to a `weakTopics` list on the attempt, so the roadmap can point at what needs another pass.

## API

Everything is mounted under `/api`. Routes marked 🔒 require an `Authorization: Bearer <token>` header.

**Auth**

- `POST /api/signup` — create an account
- `POST /api/login` — returns a JWT

**Roadmaps**

- 🔒 `POST /api/roadmaps` — generate a roadmap from `{ topic, level, learningTime }`. Returns an existing roadmap unchanged if you've already generated one with identical parameters, so retries don't burn AI calls or create duplicates.
- 🔒 `GET /api/roadmaps` — list your roadmaps
- 🔒 `GET /api/roadmaps/:id` — fetch one, including its graph
- 🔒 `PUT /api/roadmaps/:id` — update a step's status
- 🔒 `DELETE /api/roadmaps/:id`
- 🔒 `POST /api/:id/quiz-update` — apply quiz results to a roadmap

**Quizzes**

- `POST /api/quizzes` — generate a quiz from `{ topic, difficulty, type }`
- 🔒 `POST /api/quizzes/:id/submit` — submit answers, get score and weak topics back
- 🔒 `GET /api/quizzes/attempts` — your attempt history
- 🔒 `GET /api/quizzes/:quizId/attempt` — one attempt in detail

Difficulty is one of `Beginner`, `Intermediate`, `Advanced`; quiz type is one of `Theory`, `Numerical`, `Research`.

## Data model

- **User** — username, email, hashed password (bcrypt)
- **Roadmap** — owned by a user; a topic, level, and learning time, plus an ordered list of steps. Each step carries a `red` / `yellow` / `green` status and its attached resources.
- **Quiz** — a topic, difficulty, type, and its generated questions
- **QuizAttempt** — links a user, quiz, and optionally the roadmap node it was taken against; stores graded answers, score, weak topics, and pass/fail. A unique index on `(user, quiz)` means re-taking a quiz updates your attempt rather than stacking up duplicates.

## Layout

```
backend/
  app.js              Express entry point
  config/database.js  Mongoose connection
  routes/Routes.js    All API routes
  controllers/        User, Roadmap, Quiz handlers
  services/aiml.js    HTTP client for the Flask AI service
  middlewares/auth.js JWT verification
  models/             Mongoose schemas
  aiml/
    server.py         Flask entry point
    roadmap/          Prompting, JSON parsing, resource attachment
    question_engine.py  Quiz generation
frontend/
  src/pages/          Home, Login, Signup, Dashboard, Roadmap, Quiz, Contact
  src/components/     Navbar, Hero, Features, HowItWorks, CTA, Footer, modal
  src/services/       API client
Try_Quiz/             Standalone Flask quiz prototype (separate git repo)
```

`Try_Quiz/` is an earlier standalone experiment with its own git history — it isn't wired into the running app.

## Known gaps

- The Flask service prints verbose debug output for every AI call, including a truncated API key prefix, the model name, and the full response body.
- Password reset pages exist in the frontend (`/forgot-password`, `/reset-password/:email`) but have no backend routes behind them yet.
- The dashboard and roadmap pages read the JWT from `localStorage`; there's no route guard, so unauthenticated visits render and then fail on the API call.
- The deployed frontend's page title is still Vite's default (`frontend`).
