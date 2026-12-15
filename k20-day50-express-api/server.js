import express from "express";
const app = express();
const PORT = 3000;
let movies = [
  { id: 1, title: "Mắt Biếc", year: 2019 },
  { id: 2, title: "Bố Già", year: 2021 },
  { id: 3, title: "Mai", year: 2024 },
];
app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
function isValidMovie(body) {
  if (!body || typeof body !== "object") return false;
  const { title, year } = body;
  return (
    typeof title === "string" &&
    title.trim().length > 0 &&
    typeof year === "number" &&
    Number.isInteger(year) &&
    year >= 1888
  );
}
app.get("/", (req, res) => {
  res.status(200).send(`
        <!DOCTYPE html>
        <html lang="vi">
            <head>
            <meta charset="UTF-8"/>
            <title>Kho phim</title>
            </head>
            <body>
                <h1>Kho phim</h1>
            </body>
        </html>`);
});
app.get("/movies", (req, res) => {
  const keyword =
    typeof req.query.title === "string"
      ? req.query.title.trim().toLowerCase()
      : "";
  if (keyword) {
    const filteredMovies = movies.filter((movie) =>
      movie.title.toLowerCase().includes(keyword),
    );
    return res.status(200).json(filteredMovies);
  }
  res.status(200).json(movies);
});

app.get("/movies/:id", (req, res) => {
  const findMovieId = movies.find(
    (movie) => movie.id === Number(req.params.id),
  );
  if (!findMovieId) {
    return res.status(404).json({ message: "Không tìm thấy phim" });
  }
  res.status(200).json(findMovieId);
});

app.post("/movies", (req, res) => {
  if (!isValidMovie(req.body)) {
    return res.status(400).json({
      message: "Invalid title or year",
    });
  }
  const { title, year } = req.body;
  const newMovie = {
    id: movies.length > 0 ? movies[movies.length - 1].id + 1 : 1,
    title,
    year,
  };
  movies.push(newMovie);
  res.status(201).json(newMovie);
});

app.put("/movies/:id", (req, res) => {
  if (!isValidMovie(req.body)) {
    return res.status(400).json({ message: "Invalid title or year" });
  }
  const index = movies.findIndex((movie) => movie.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Movie not found" });
  }
  movies[index] = {
    id: Number(req.params.id),
    title: req.body.title.trim(),
    year: req.body.year,
  };
  res.json(movies[index]);
});

app.delete("/movies/:id", (req, res) => {
  const index = movies.findIndex((movie) => movie.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Movie not found" });
  }
  movies.splice(index, 1);
  res.status(204).send();
});
app.get("/boom", async (req, res) => {
  throw new Error("Boom error");
});

app.use((req, res) => {
  res.status(404).json({ message: "Not Found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Lỗi server" });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
