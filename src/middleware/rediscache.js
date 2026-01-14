const redisClient = require("../config/redis");

module.exports = (keyBuilder, ttl = 120) => {
  return async (req, res, next) => {
    const key = keyBuilder(req);

    try {
      const data = await redisClient.get(key);

      if (data) {
        return res.status(200).json(JSON.parse(data));
      }

      const response = res.json;

      res.json = (body) => {
        redisClient.setEx(key, ttl, JSON.stringify(body));
        response.call(res, body);
      };

      next();
    } catch (error) {
      next();
    }
  };
};
