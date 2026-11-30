import fs from "node:fs/promises";
import path from "path";
import os from "os";

function main() {
  console.log("Temp dir gốc:", os.tmpdir());

  const directory = fs.mkdtemp(
    path.join(os.tmpdir(), "my-temp-dir-"),
    (err, directory) => {
      if (err) throw err;

      const filename = path.join(directory, "my-temp-file.txt-");
      console.log("Đường dẫn file: ", filename);

      fs.writeFileSync(filename, "Hello, world");
      fs.appendFileSync(filename, "\nThis is a temporary file.");
      const content = fs.readFileSync(filename, "utf-8");
      console.log("Nội dung file: \n", content);
    },
  );
}
main();
