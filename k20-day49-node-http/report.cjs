const fs = require("node:fs/promises");
const os = require("os");
const path = require("path");

async function main() {
  const dataPath = path.join(__dirname, "data", "book.json");
  let rawData;
  try {
    rawData = await fs.readFile(dataPath, "utf8");
  } catch (error) {
    if (error && error.code === "ENOENt") {
      console.error("ENOENT");
      process.exitCode = 1;
      return;
    }
    console.error(error.code || error.message);
    process.exitCode = 1;
    return;
  }

  const books = JSON.parse(rawData);
  const lines = books.map((book) => `${book.title} - ${book.author}`);

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "books-report-"));
  const reportFile = path.join(tempDir, "report.txt");

  await fs.writeFile(reportFile, lines.join(os.EOL) + os.EOL, "utf8");
  await fs.appendFile(
    reportFile,
    `OS: ${os.type()} (${os.platform()} ${os.release()})${os.EOL}`,
    "utf8",
  );
  const content = await fs.readFile(reportFile, "utf8");
  console.log(content.trimEnd());
}

main();
