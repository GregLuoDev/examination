module.exports = async function (req, conn, jwt) {
  try {
    const token = req.header("Authorization");
    if (token) {
      let userId = jwt.decode(
        token,
        "iNs0QQaR^2ls9yFZQWUk&FS#zY5P!mfnBpuVyLaG3#2kSJJ3892j"
      );
      userId = userId.substring(0, userId.indexOf("##"));
      if (!userId) {
        console.log("Unauthorized");
        return false;
      } else {
        //console.log("userId in checkAuthorization:", userId);
        var sql = `select token from people where id =${userId} `;

        let data = await new Promise((resolve, reject) => {
          conn.query(sql, (err, result) => {
            if (err) reject(err);
            resolve(result);
          });
        });
        //console.log("token in DB of checkAuthorization:", data[0].token);
        if (data[0].token === token) return true;
        else return false;
      }
    } else return false;
  } catch {
    return false;
  }
};
