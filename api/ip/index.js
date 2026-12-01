const handler = require("./[ip].js");

module.exports = (req, res) => {
  req.query = req.query || {};
  req.query.ip = req.query.ip || "";
  return handler(req, res);
};
