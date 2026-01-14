const mongoose = require("mongoose");
const { encrypt, decrypt } = require("../utils/crypto");
const { BusinessRequestStatus } = require("../utils/status");

const RequestSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      set: encrypt,
      get: decrypt,
    },
    age: { type: Number, required: true },
    sex: { type: String, required: true },
    phonenumber: { type: String, required: true, set: encrypt, get: decrypt },
    aadharnumber: { type: String, required: true, set: encrypt, get: decrypt },
    jobrole: { type: String, required: true },
    workinghours: { type: String, required: true },
    email: { type: String, required: true },
    status: {
      type: String,
      enum: ["REQUESTED", "WORK_IN_PROGRESS", "CLOSED", "REJECTED"],
      default: "REQUESTED",
    },
    request_no: {
      type: String,
      unique: true,
    },
  },
  {
    versionKey: false,
    toJSON: { getters: true },
    timestamps: true,
  }
);
const ActionSchema = new mongoose.Schema(
  {
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: "requests" },
    status: {
      type: String,
      enum: Object.values(BusinessRequestStatus),
      required: true,
    },
    reason: { type: String },
  },
  { versionKey: false, timestamps: true }
);

const RequestModel = mongoose.model("requests", RequestSchema);
const ActionModel = mongoose.model("actions", ActionSchema);

module.exports = {
  RequestModel,
  ActionModel,
};
