module.exports = function (app, conn, jwt) {
  var moment = require("moment");

  app.post("/api/setPassword", (req, res) => {
    var params = req.body;
    //console.log('params in setPassword:', params);
    if (!params.newPassword && !params.email) return;

    var sql = `update people set password ='${params.newPassword}' where  `;
    if (params.password) {
      sql += ` BINARY  password = '${params.password}' `;
    } else {
      sql += ` password is null `;
    }

    sql += ` and email = '${params.email}'  `;

    //console.log("sql in setPassword:", sql);

    conn.query(sql, function (err, result) {
      if (err) {
        console.log("error in setPassword", err);
        res.status(500).send("Cannot set new password. " + err);
      }
      if (result) {
        //console.log("result in setPassword", result);
        if (result.changedRows == 0) {
          res.status(500).send("Cannot set new password.");
        } else {
          res.json(result);
        }
      }
    });
  });

  app.get("/api/checkPassword", (req, res) => {
    var sql = `select id from people `;

    var params = req.query;
    if (!params.password) return;

    sql += `where BINARY password ='${params.password}' and id='${params.id}' `;

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get user. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/checkRefNo", (req, res) => {
    var sql = `select id from people `;

    var params = req.query;
    if (!params.refNo) return;

    sql += `where refNo ='${params.refNo}' and id !=${params.userId}`;

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot checkRefNo. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/getUser", (req, res) => {
    var sql = `select id,type,email,givenname,surname,orders,status,permission,mobile,address,token,refNo,credits,note,lastModifiedTime  from people `;

    var params = req.query;
    //console.log('params in getUser:', params);
    if (!params.password) return;
    sql += `where BINARY password ='${params.password}' `;

    sql += ` and email = '${params.email}'  `;

    //console.log("sql in getUser:", sql);

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get user. " + err);
      } else {
        if (result[0] && result[0].id) {
          let token = jwt.sign(
            result[0].id + "##" + moment().format("YYYY-MM-DD_HH-mm-ss"),
            "iNs0QQaR^2ls9yFZQWUk&FS#zY5P!mfnBpuVyLaG3#2kSJJ3892j"
          );
          result[0].token = token;
        }
        //console.log("result of getUser with token", result);
        res.json(result);
      }
    });
  });

  app.get("/api/getUserById", (req, res) => {
    var sql = `select id,type,email,givenname,surname,orders,status,permission,mobile,address,token,refNo,credits,note,lastModifiedTime from people `;

    var params = req.query;
    //console.log('params in getUser:', params);
    if (!params.id) return;
    sql += `where id ='${params.id}' `;

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get user. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/getUserWithToken", (req, res) => {
    var params = req.query;
    let newUser = JSON.parse(params.user);
    //console.log("params in getUserWithToken:", params);
    if (!newUser) return;
    let token = jwt.sign(
      newUser.id,
      "iNs0QQaR^2ls9yFZQWUk&FS#zY5P!mfnBpuVyLaG3#2kSJJ3892j"
    );
    newUser.token = token;
    //console.log("newUser of getUserWithToken", newUser);
    res.json(newUser);
  });
};
