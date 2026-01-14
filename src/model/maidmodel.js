const mongoose = require("mongoose");
const { encrypt, decrypt } = require("../utils/crypto");

const MaidSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      get: decrypt,
    },
    age: {
      type: Number,
      required: true,
    },
    sex: {
      type: String,
      required: true,
    },
    phonenumber: {
      type: String,
      required: true,
      get: decrypt,
    },
    aadharnumber: {
      type: String,
      required: true,
      get: decrypt,
    },
    jobrole: {
      type: String,
      required: true,
    },
    workinghours: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { getters: true },
  }
);
module.exports = mongoose.model("maid", MaidSchema);
