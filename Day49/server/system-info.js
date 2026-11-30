import { log } from "node:console"
import os from "node:os"

console.log(os.platform());
console.log(os.freemem()/1024/1024/1024);


