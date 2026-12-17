// Loads .env before the other imports run, so they can read process.env.
import "dotenv/config";
import express from "express";
import cors from "cors";
import routes from "./routes/index.js";

const app = express();
const PORT = process.env.PORT || 4001;

// Behind a hosting provider's proxy, set TRUST_PROXY to the number of
// proxies (usually 1) so Express reads each visitor's address from the
// X-Forwarded-For header; the sign-in limits count failures per address.
// Unset, Express trusts no proxy, so a visitor can't fake that header.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}
const CLIENT_URL = process.env.CLIENT_URL;

if (!CLIENT_URL) {
  console.warn("CLIENT_URL isn't set, so browsers can't call the API. See .env.example.");
}

// Parses JSON and form bodies into req.body.
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Lets the React app, and only the React app, call the API from the
// browser. Without CLIENT_URL it allows no site at all: given no origin,
// the cors package would allow every site.
app.use(
  cors({
    origin: CLIENT_URL || false,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    // The app sends JSON, and its login token in a "token" header.
    allowedHeaders: ["Content-Type", "token"],
  })
);

app.use("/api", routes);

app.listen(PORT, () => {
  console.log(`API Server now listening on port ${PORT}`);
});
