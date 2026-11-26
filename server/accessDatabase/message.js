module.exports = function (app, conn, jwt) {
  ///////Message
  app.post("/api/insertMessage", (req, res) => {
    var params = req.body;
    var newPerson = {
      text: params.text,
      fromId: params.fromId,
      toId: params.toId,
      questionId: params.questionId,
    };

    conn.query("INSERT INTO messages SET ?", newPerson, function (err, result) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send(
            "Cannot insert message:" + JSON.stringify(newPerson) + ". " + err
          );
      }
      if (result) {
        res.json(result);
      }
    });
  });
  app.post("/api/deleteMessage", (req, res) => {
    var params = req.body;
    var sql = `delete from messages where id='${params.id}'`;
    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot update message:" + params.id + ". " + err);
      }
      if (result) {
        res.json(result);
      }
    });
  });

  app.post("/api/updateMessage_isRead", (req, res) => {
    var params = req.body;
    if (!params.id) return;

    var sql = `
    UPDATE messages
    SET isRead = 1 
     where id = (${params.id}) `;

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot update Message. " + err);
      } else if (result) {
        res.json(result);
      }
    });
  });

  app.get("/api/getMessages", (req, res) => {
    var params = req.query;
    //console.log('params:', params);
    if (!params) {
      res.send(null);
      return;
    }

    var sql = `select m.id, text, fromId, toId, questionId, setNo, q.type,category, source,
    pf.givenname fromName, 
    pt.givenname toName,
    isRead, DATE_FORMAT(DATE_ADD(m.lastModifiedTime, INTERVAL 11 HOUR), "%Y-%m-%d %H:%i:%s") lastModifiedTime 
     from messages  m
     left join questions q on m.questionId=q.id 
     left join people pt on m.toId=pt.id  
     left join people pf on m.fromId=pf.id
     left join categories ct on ct.id=q.categoryId `;
    if (params.userId != undefined) {
      sql += `where m.lastModifiedTime >= DATE(NOW() - INTERVAL 30 DAY) and (toId = '${params.userId}' or fromId = '${params.userId}')  `;
    }
    sql += " order by m.id desc "; // limit 300

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get messages. " + err);
      } else {
        res.json(result);
      }
    });
  });
};
