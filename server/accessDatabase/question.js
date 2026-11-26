module.exports = function (app, conn, jwt) {
  let checkAuthorization = require("./checkAuthorization.js");
  var moment = require("moment");

  app.post("/api/insertUpdateUserQuestionSet", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.body;
    //console.log("params in insertUpdateUserQuestion", params);
    var sql = `
      INSERT INTO userquestionsets (userId,setNo,type,finished,random ) VALUES 
      (${params.userId},${params.setNo},'${params.type}','${params.finished}',${params.random})
      ON DUPLICATE KEY UPDATE finished=VALUES(finished), random=VALUES(random)
    `;

    //console.log("sql in insertUpdateUserQuestion", sql);

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot insert/update UserQuestionSet. " + err);
      }
      if (result) {
        res.json(result);
      }
    });
  });

  app.get("/api/getUserQuestionSets", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.query;
    //console.log("params in getUserQuestionSets:", params);

    var sql = `
    select userId, type, setNo,finished, 
      DATE_FORMAT(DATE_ADD(lastModifiedTime, INTERVAL 11 HOUR) , "%m/%d %H:%i") lastModifiedTime, 
      TIME_TO_SEC(TIMEDIFF(current_timestamp, lastModifiedTime)) < 23*3600 isFinishedWithin1Day
    from userquestionsets where 1=1 `;

    if (params.userId) {
      sql += ` and userId =${params.userId} `;
    }

    //console.log("sql of getUserQuestionSets", sql);

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get UserQuestionSets. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.post("/api/updateCommonContent", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.body;
    var newItem = {
      content: params.content,
    };

    conn.query(
      "UPDATE commoncontents SET ? where id=?",
      [newItem, params.id],
      function (err, result) {
        if (err) {
          console.log(err);
          res
            .status(500)
            .send(
              "Cannot update material:" + JSON.stringify(newItem) + ". " + err
            );
        }
        if (result) {
          res.json(result);
        }
      }
    );
  });
  app.post("/api/deleteCommonContent", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.body;
    var sql = `delete from commoncontents where id=${params.id}`;
    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send("Cannot delete commoncontent:" + params.id + ". " + err);
      } else if (result) {
        res.json(result);
      }
    });
  });
  app.post("/api/insertCommonContent", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.body;
    var newItem = {
      content: params.content,
    };

    conn.query(
      "INSERT INTO commoncontents SET ?",
      newItem,
      function (err, result) {
        if (err) {
          console.log(err);
          res
            .status(500)
            .send(
              "Cannot insert commoncontents:" +
                JSON.stringify(newItem) +
                ". " +
                err
            );
        } else if (result) {
          res.json(result);
        }
      }
    );
  });

  app.get("/api/getCommonContents", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.query;
    //console.log("params in getCommonContents:", params);
    var sql = `
    select id, content, concat(id,'-',DATE_FORMAT(DATE_ADD(lastModifiedTime, INTERVAL 10 HOUR) , "%Y-%m-%d %H:%i:%s")) lastModifiedTime
    from commoncontents c `;

    if (params.questionIds) {
      sql += `
       where id in
        ( select distinct commonContentId from questions where id in (${params.questionIds}) )
      order by c.lastModifiedTime desc `;
    } else {
      sql += `     
      order by c.lastModifiedTime desc limit 3`;
    }
    //console.log("sql of getCommonContents", sql);

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get commoncontents. " + err);
      } else {
        res.json(result);
      }
    });
  });
  app.get("/api/getCommonContentById", async (req, res) => {
    var params = req.query;

    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var sql = `
    select id, content, DATE_FORMAT(DATE_ADD(lastModifiedTime, INTERVAL 11 HOUR) , "%Y-%m-%d %H:%i:%s") lastModifiedTime
    from commoncontents   
    where id = ${params.id}
    `;
    //console.log("sql of getCommonContentById", sql);
    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot getCommonContentById. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/getCategories", async (req, res) => {
    var sql = `
    select * from categories order by category `;

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot getCategories. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.post("/api/insertQuestion", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.body;
    var newItem = {
      type: params.type,
      categoryId: params.categoryId,
      level: params.level,
      commonContentId: params.commonContentId,
      content: params.content,
      answerA: params.answerA,
      answerB: params.answerB,
      answerC: params.answerC,
      answerD: params.answerD,
      answerE: params.answerE,
      correctAnswer: params.correctAnswer,
      note: params.note,
      setNo: params.setNo,
      wrongQuestionOfChenyi: params.wrongQuestionOfChenyi,
      newQuestionOfChenyi: params.newQuestionOfChenyi,
      source: params.source,
    };

    conn.query("INSERT INTO questions SET ?", newItem, function (err, result) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send(
            "Cannot insert question:" + JSON.stringify(newItem) + ". " + err
          );
      } else if (result) {
        res.json(result);
      }
    });
  });

  app.post("/api/updateQuestion", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.body;
    var newItem = {};
    if (params.updateAll) {
      newItem = {
        type: params.type,
        categoryId: params.categoryId,
        level: params.level,
        commonContentId: params.commonContentId,
        content: params.content,
        answerA: params.answerA,
        answerB: params.answerB,
        answerC: params.answerC,
        answerD: params.answerD,
        answerE: params.answerE,
        correctAnswer: params.correctAnswer,
        note: params.note,
        setNo: params.setNo,
        wrongQuestionOfChenyi: params.wrongQuestionOfChenyi,
        newQuestionOfChenyi: params.newQuestionOfChenyi,
        source: params.source,
      };

      conn.query(
        "UPDATE questions SET ? where id=?",
        [newItem, params.id],
        function (err, result) {
          if (err) {
            console.log(err);
            res
              .status(500)
              .send(
                "Cannot update question:" + JSON.stringify(newItem) + ". " + err
              );
          } else if (result) {
            res.json(result);
          }
        }
      );
    } else {
      let sql = `
      UPDATE questions SET 
        correctAnswerCount = correctAnswerCount + ${params.correctAnswerCount} , 
        totalAnswerCount = totalAnswerCount + ${params.totalAnswerCount}
      where id=${params.id} `;

      conn.query(sql, function (err, result) {
        if (err) {
          console.log(err);
          res.status(500).send("Cannot update question. " + err);
        } else {
          res.json(result);
        }
      });
    }
  });

  app.post("/api/insertUpdateUserQuestion", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.body;
    //console.log("params in insertUpdateUserQuestion", params);
    var sql = `
      INSERT INTO userquestions (userId,questionId,userAnswer) VALUES (${params.userId},${params.questionId},'${params.userAnswer}')
      ON DUPLICATE KEY UPDATE userAnswer=VALUES(userAnswer)
    `;

    //console.log("sql in insertUpdateUserQuestion", sql);

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send("Cannot insert/update the answer of user question. " + err);
      }
      if (result) {
        res.json(result);
      }
    });
  });

  app.get("/api/getTestReport", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.query;
    //console.log("req in getTestReport", req);
    var sql = `
    select category,correctCount, total, 100*correctCount/total percentage from 
    (
    select  c.category, ifnull(sum( q.correctAnswer= userAnswer),0) correctCount,  count(*) total
    from questions q 
    left join  userquestions uq  on (q.id=uq.questionId and userId = ${params.userId} )
    left join categories c on q.categoryId=c.id
    where q.setNo=${params.setNo} and q.type='${params.type}'
    group by c.category
    )aa
    order by percentage, category
    `;

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get TestReport. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/getUserWrongQuestionTypes", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.query;
    //console.log("req in getUserWrongQuestionTypes", req);
    var sql = `
    SELECT distinct q.type, q.categoryId, c.category FROM userquestions uq
    left join questions q on uq.questionId=q.id
    left join categories c on q.categoryId=c.id
    where userId=${params.userId} and q.categoryId is not null  and uq.userAnswer != q.correctAnswer 
    `;

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get UserWrongQuestionType. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/getQuestionTotalNumbers", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.query;

    var sql = `
    select  setNo, type, count(*) totalNumber from questions group by  setNo, type order by setNo, type
    `;

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get QuestionTotalNumber. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/getUserQuestions_CorrectNumber", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var params = req.query;
    //console.log("params in getUserQuestions_CorrectNumber:", params);

    var sql = `
    select bb.setNo, bb.type, cc.correctNumber, bb.totalNumber from
    (
      select  setNo, type, count(*) totalNumber from questions group by  setNo, type
    ) bb
    left join 
    (
      select setNo, type, count(*) correctNumber from
      (
        select uq.questionId,userAnswer, q.setNo, q.type,q.correctAnswer
        from userquestions uq 
        left join questions q on q.id=uq.questionId
        where userId =${params.userId} and uq.userAnswer=q.correctAnswer
      )aa
      group by setNo, type	
    )cc on bb.setNo=cc.setNo and bb.type=cc.type
    `;

    //console.log("sql of getUserQuestions_CorrectNumber", sql);

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get UserQuestions. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/getQuestions", async (req, res) => {
    var params = req.query;
    console.log(
      moment().format("YYYY-MM-DD HH:mm:ss"),
      "-",
      req.ip,
      ":",
      params.userName
    );

    console.log("params in getQuestions:", params);
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var sql = `
    select q.id, q.type, categoryId, c.category, level, setNo, commonContentId, content, 
      answerA, answerB, answerC, answerD, answerE, 
      note, correctAnswer, wrongQuestionOfChenyi,newQuestionOfChenyi, source,
      DATE_FORMAT(DATE_ADD(q.lastModifiedTime, INTERVAL 11 HOUR) , "%Y-%m-%d %H:%i:%s") lastModifiedTime
    from questions q    
    left join categories c on q.categoryId=c.id
    `;

    if (params.filter) {
      sql = ` 
      select q.id, q.type, categoryId, c.category, level, setNo, commonContentId,SUBSTRING(content, 1,30) content, 
        SUBSTRING(answerA, 1,10) answerA, SUBSTRING(answerB, 1,10)  answerB, SUBSTRING(answerC, 1,10)  answerC, 
        SUBSTRING(answerD, 1,10) answerD, SUBSTRING(answerE, 1,10) answerE,
        note, correctAnswer, wrongQuestionOfChenyi,newQuestionOfChenyi, source,
        DATE_FORMAT(DATE_ADD(q.lastModifiedTime, INTERVAL 11 HOUR) , "%Y-%m-%d %H:%i:%s") lastModifiedTime
      from questions q        
      left join categories c on q.categoryId=c.id
    `;
      if (
        params.filter.indexOf("=") > -1 ||
        params.filter.indexOf(">") > -1 ||
        params.filter.indexOf("<") > -1 ||
        params.filter.indexOf("like") > -1
      ) {
        sql += `  
        where  ${params.filter} 
      `;
      } else {
        sql += `  
        where q.id like '%${params.filter}%' or content like '%${params.filter}%' or source like '%${params.filter}%' 
      `;
      }
    } else if (params.wrongQuestionOfChenyi === "true") {
      //get wrong questions of Chenyi
      sql += ` 
      where wrongQuestionOfChenyi=1 and q.id not in(	
          select q.id from questions q left join userquestions uq on uq.questionId=q.id
          where wrongQuestionOfChenyi=1 and uq.userId=${params.userId} and uq.userAnswer=q.correctAnswer
      )  
    `;

      if (params.limitTime === "true") {
        sql += ` and TIME_TO_SEC(TIMEDIFF(current_timestamp, q.lastModifiedTime)) > 47*3600 `;
      }

      if (params.source) {
        sql += ` and q.source like '%${params.source}%' `;
      }
      sql += `  order by q.lastModifiedTime desc limit 250 `; //
    } else if (params.newQuestionOfChenyi === "true") {
      //get new questions of Chenyi
      sql += ` 
      where newQuestionOfChenyi=1 and q.id not in(	
          select id from questions q left join userquestions uq on uq.questionId=q.id
          where newQuestionOfChenyi=1 and uq.userId=${params.userId} and uq.userAnswer=q.correctAnswer
      )
    `;
      if (params.source) {
        sql += ` and q.source like '%${params.source}%' `;
      }
      sql += `  order by q.lastModifiedTime desc  limit 500 `; // limit 450
    } else if (!params.setNo && !params.type) {
      //get all questions
      sql = `
        select q.id, q.type, categoryId, c.category, level, setNo, commonContentId,SUBSTRING(content, 1,30) content, 
          SUBSTRING(answerA, 1,10) answerA, SUBSTRING(answerB, 1,10)  answerB, SUBSTRING(answerC, 1,10)  answerC, 
          SUBSTRING(answerD, 1,10) answerD, SUBSTRING(answerE, 1,10) answerE,
          note, correctAnswer, wrongQuestionOfChenyi,newQuestionOfChenyi, source,
          DATE_FORMAT(DATE_ADD(q.lastModifiedTime, INTERVAL 11 HOUR) , "%Y-%m-%d %H:%i:%s") lastModifiedTime
        from questions q            
        left join categories c on q.categoryId=c.id
        order by lastModifiedTime desc 
        limit 3 `;
    } else if (
      !params.setNo &&
      params.type &&
      !params.categoryId &&
      params.isRedo === "true"
    ) {
      //get wrong questions for this type, userId
      sql += `
        join userquestions uq on uq.questionId=q.id 
        where  q.type ='${params.type}' and uq.userId=${params.userId} and uq.userAnswer != q.correctAnswer 
        limit 200
        `;
    } else if (
      !params.setNo &&
      params.type &&
      params.categoryId &&
      params.isRedo === "true"
    ) {
      //get wrong questions for this type, categoryId, userId
      sql += `
        join userquestions uq on uq.questionId=q.id 
        where  q.type ='${params.type}' and categoryId ='${params.categoryId}' and uq.userId=${params.userId} and uq.userAnswer != q.correctAnswer 
        `;
    } else if (params.setNo && params.type && params.isRedo === "true") {
      //get wrong and not done questions for this setNo, type, userId
      sql += ` where 
        setNo =${params.setNo} and q.type ='${params.type}' and
        q.id not in(    
          select id from questions q left join userquestions uq on uq.questionId=q.id
          where setNo =${params.setNo} and type ='${params.type}' and uq.userId=${params.userId} and uq.userAnswer=q.correctAnswer
        )  `;
    } else if (params.setNo && params.type && params.isRedo === "false") {
      //get questions for this setNo, type
      sql += `
        where setNo =${params.setNo} and q.type ='${params.type}' 
        order by ISNULL(commonContentId), commonContentId `;
    }

    console.log("sql of getQuestions", sql);

    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get questions. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.get("/api/getQuestionById", async (req, res) => {
    var params = req.query;

    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    var sql = `
    select q.id, type,categoryId, level, setNo, commonContentId, cc.content commonContent, q.content, 
      answerA, answerB, answerC, answerD, answerE, 
      note, correctAnswer, wrongQuestionOfChenyi,newQuestionOfChenyi, source,
      DATE_FORMAT(DATE_ADD(q.lastModifiedTime, INTERVAL 11 HOUR) , "%Y-%m-%d %H:%i:%s") lastModifiedTime
    from questions q   
		left join commoncontents cc on cc.id= q.commonContentId
    where q.id = ${params.id}
    `;
    //console.log("sql of getQuestionById", sql);
    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get question by Id. " + err);
      } else {
        res.json(result);
      }
    });
  });

  app.post("/api/deleteQuestion", (req, res) => {
    var params = req.body;
    var sql = `delete from questions where id=${params.id}`;
    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send("Cannot delete question:" + params.id + ". " + err);
      } else if (result) {
        res.json(result);
      }
    });
  });

  app.get("/api/getSources", async (req, res) => {
    var sql = `
    select distinct source from questions 
    where source is not null and source <> ''
    order by lastModifiedTime desc
    `;
    //console.log("sql of getQuestionById", sql);
    conn.query(sql, function (err, result) {
      if (err) {
        console.log(err);
        res.status(500).send("Cannot get sources. " + err);
      } else {
        res.json(result);
      }
    });
  });
};
