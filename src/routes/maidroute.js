const express = require("express");
const cache = require("../middleware/rediscache");
const {
  createmaid,
  getallmaids,
  getbyid,
  updatemaid,
  deletemaid,
  getmaidrequests,
  approverequeststatus,
  rejectrequeststatus,
} = require("../controller/maidcontroller");
const auth = require("../controller/auth.controller");
const router = express.Router();
router.post("/maids", createmaid);
router.get(
  "/maids",
  auth.protect,
  auth.adminOnly,
  cache((req) => "maids:" + JSON.stringify(req.query)),
  getallmaids
);

router.get(
  "/maids/:id",
  auth.protect,
  auth.adminOnly,
  cache((req) => "maid:" + req.params.id),
  getbyid
);

router.put("/maids/:id", auth.protect, auth.adminOnly, updatemaid);
router.delete("/maids/:id", auth.protect, auth.adminOnly, deletemaid);
router.get("/maidrequests", auth.protect, auth.adminOnly, getmaidrequests);
router.post(
  "/maidrequests/:id",
  auth.protect,
  auth.adminOnly,
  approverequeststatus,
  rejectrequeststatus
);
module.exports = router;
