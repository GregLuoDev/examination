module.exports = function (app, conn, jwt) {
  let checkAuthorization = require("./checkAuthorization.js");

  app.post("/api/insertCreditHistory", (req, res) => {
    var params = req.body;
    var data = {
      userId: params.userId,
      deductedCredits: params.deductedCredits,
      addedCredits: params.addedCredits,
      addedCreditsFromUserId: params.addedCreditsFromUserId,
      addedCreditsToUserId: params.addedCreditsToUserId,
      description: params.description,
    };

    conn.query("INSERT INTO creditHistory SET ?", data, function (err, result) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send(
            "Cannot insert Credit History:" + JSON.stringify(data) + ". " + err
          );
      }
      if (result) {
        res.json(result);
      }
    });
  });

  app.post("/api/deleteCreditHistory", (req, res) => {
    var params = req.body;
    var sql = `delete from creditHistory where id='${params.id}'`;
    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send("Cannot delete creditHistory:" + params.id + ". " + err);
      }
      if (result) {
        res.json(result);
      }
    });
  });

  app.get("/api/getCreditHistories", (req, res) => {
    var params = req.query;
    //console.log('params:', params);
    if (!params) {
      res.send(null);
      return;
    }

    var sql = `
    select ch.id, ps.refNo person, deductedCredits,addedCredits,
      pf.refNo fromName, pt.refNo toName, description,
      DATE_FORMAT(DATE_ADD(ch.lastModifiedTime, INTERVAL 11 HOUR), "%Y-%m-%d %H:%i:%s") lastModifiedTime  
    from creditHistory ch
    left join people ps on ch.userId=ps.id  
    left join people pt on ch.addedCreditsToUserId=pt.id  
    left join people pf on ch.addedCreditsFromUserId=pf.id    
    `;
    //sql += ` where projectId ='${params.projectId}' `;
    if (params.userId != undefined) {
      sql += `where userId =${params.userId} or addedCreditsToUserId ='${params.userId}' or addedCreditsFromUserId ='${params.userId}' `;
    }
    sql += " order by id desc limit 500 ";

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get creditHistory. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.post("/api/insertPerson", (req, res) => {
    var params = req.body;
    var newPerson = {
      type: params.type,
      givenname: params.givenname,
      surname: params.surname,
      mobile: params.mobile,
      email: params.email,
      address: params.address,
      status: params.status,
      note: params.note,
      password: params.password,
      refNo: params.refNo,
    };

    conn.query("INSERT INTO people SET ?", newPerson, function (err, result) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send(
            "Cannot insert person:" + JSON.stringify(newPerson) + ". " + err
          );
      }
      if (result) {
        res.json(result);
      }
    });
  });

  app.post("/api/updatePerson", (req, res) => {
    var params = req.body;
    var newItem = {};
    if (params.updateAll) {
      newItem = {
        type: params.type,
        givenname: params.givenname,
        surname: params.surname,
        mobile: params.mobile,
        email: params.email,
        address: params.address,
        note: params.note,
        status: params.status,
        permission: params.permission,
        orders: params.orders,
      };

      conn.query(
        "UPDATE people SET ? where id=?",
        [newItem, params.id],
        function (err, result) {
          if (err) {
            console.log(err);
            res
              .status(500)
              .send(
                "Cannot update person:" + JSON.stringify(newItem) + ". " + err
              );
          }
          if (result) {
            res.json(result);
          }
        }
      );
    } else if (params.orders) {
      let sql = `
      UPDATE people SET 
      orders = CONCAT(CASE WHEN orders IS NULL THEN '' ELSE CONCAT(orders,';') END, '${params.orders}'),
      credits =  CASE WHEN credits IS NULL THEN 0 ELSE credits END - ${params.usedCredits} 
      where id=${params.id} `;

      conn.query(sql, function (err, result) {
        if (err) {
          console.log(err);
          res.status(500).send("Cannot update person. " + err);
        } else {
          res.json(result);
        }
      });
    } else if (params.id && params.appendedCredits) {
      let sql = `
      UPDATE people SET 
      credits =  CASE WHEN credits IS NULL THEN 0 ELSE credits END + ${params.appendedCredits} 
      where id='${params.id}' `;

      conn.query(sql, function (err, result) {
        if (err) {
          console.log(err);
          res.status(500).send("Cannot update person. " + err);
        } else {
          res.json(result);
        }
      });
    } else if (params.id && params.usedCredits) {
      let sql = `
      UPDATE people SET 
      where id='${params.id}' `;

      conn.query(sql, function (err, result) {
        if (err) {
          console.log(err);
          res.status(500).send("Cannot update person. " + err);
        } else {
          res.json(result);
        }
      });
    } else if (params.token) {
      newItem.token = params.token;

      conn.query(
        "UPDATE people SET ? where id=?",
        [newItem, params.id],
        function (err, result) {
          if (err) {
            console.log(err);
            res
              .status(500)
              .send(
                "Cannot update person:" + JSON.stringify(newItem) + ". " + err
              );
          } else if (result) {
            res.json(result);
          }
        }
      );
    }
  });

  app.post("/api/deletePerson", (req, res) => {
    var params = req.body;
    var sql = `delete from people where id='${params.id}'`;
    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot update person:" + params.id + ". " + err);
      }
      if (result) {
        res.json(result);
      }
    });
  });

  app.get("/api/getPeople", (req, res) => {
    var params = req.query;
    //console.log('params:', params);
    if (!params) {
      res.send(null);
      return;
    }

    var sql = `select  id,type,email,givenname,orders,status,permission,mobile,token,refNo,credits, note,
    DATE_FORMAT(DATE_ADD(lastModifiedTime, INTERVAL 11 HOUR) , "%Y-%m-%d %H:%i:%s") lastModifiedTime 
    from people `;
    //sql += ` where projectId ='${params.projectId}' `;
    if (params.type != undefined) {
      sql += `where type ='${params.type}' `;
    }
    sql += " order by  email, lastModifiedTime desc "; // limit 300

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get people. " + err);
      } else {
        res.json(result);
      }
    });
  });
};
