const express = require("express");
const consola = require("consola");
const { Nuxt, Builder } = require("nuxt");
const app = express();
const bodyParser = require("body-parser");
const cors = require("cors"); // 解决跨域问题
const jwt = require("jsonwebtoken");
const squareConnect = require("square-connect");

app.use(bodyParser.json({ limit: "10mb", extended: true })); // handle json data
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true })); // handle URL-encoded data
app.set("trust proxy", true);

//https://github.com/sidorares/node-mysql2
var mysql = require("mysql2");
//https://github.com/sidorares/node-mysql2#using-connection-pools
var conn = mysql.createPool({
  connectionLimit: 10,
  host: "localhost",
  user: "root",
  password: "Chen2Luo!!",
  database: "exam",
});

// Import and Set Nuxt.js options
const config = require("../nuxt.config.js");
config.dev = process.env.NODE_ENV !== "production";

//For sending email. https://juejin.im/post/5e17ea735188254d3c283b6d
app.use(cors());
app.use(express.static(__dirname + "/")); //静态目录

// Set the Access Token
const accessToken =
  "EAAAES0MadfuAkygLWWaMq8T0-9UQA0uN5xt8Wp63S1G_xRpcjjLiiqQwaxlfBpG";
// Set Square Connect credentials and environment
const defaultClient = squareConnect.ApiClient.instance;
// Configure OAuth2 access token for authorization: oauth2
const oauth2 = defaultClient.authentications["oauth2"];
oauth2.accessToken = accessToken;
// Set 'basePath' to switch between sandbox env and production env
// sandbox: https://connect.squareupsandbox.com
// production: https://connect.squareup.com
defaultClient.basePath = "https://connect.squareup.com";

async function start() {
  // Init Nuxt.js
  const nuxt = new Nuxt(config);
  const { host, port } = nuxt.options.server;
  await nuxt.ready();
  // Build only in dev mode
  if (config.dev) {
    const builder = new Builder(nuxt);
    await builder.build();
  }

  /////////////////////
  require("./file/file")(app);
  require("./accessDatabase/message")(app, conn, jwt);

  require("./accessDatabase/login")(app, conn, jwt);
  require("./accessDatabase/people")(app, conn, jwt);
  require("./accessDatabase/question")(app, conn, jwt);
  require("./payment")(app, conn, jwt, squareConnect);

  /////////////////////

  // Give nuxt middleware to express
  app.use(nuxt.render);

  // Listen the server
  app.listen(port, host);
  consola.ready({
    message: `Server listening on http://${host}:${port}`,
    badge: true,
  });
}
start();
