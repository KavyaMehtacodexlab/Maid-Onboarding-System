const maidmodel = require("../model/maidmodel");
const MaidService = require("../service/maidservice");
const { ActionModel, RequestModel } = require("../model/requests.model");
const redisClient = require("../config/redis");
const { sendMail } = require("../utils/sendmail");

// exports.createmaid = async (req, res) => {
//   try {
//     const maid = await MaidService.createmaid(req.body);
//     await redisClient.flushAll();
//     res.status(201).json(maid);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };
async function generateRequestNumber() {
  const lastRequest = await RequestModel.findOne().sort({ createdAt: -1 });

  if (lastRequest && lastRequest.request_no) {
    const lastNumber = parseInt(lastRequest.request_no.split("_")[1]);
    const nextNumber = lastNumber + 1;

    return `REQUEST_${String(nextNumber).padStart(2, "0")}`;
  } else {
    return "REQUEST_01";
  }
}

exports.createmaid = async (req, res) => {
  try {
    const nextRequestNo = await generateRequestNumber();
    const request = await MaidService.createmaid(req.body, nextRequestNo);
    const status = request.status || "REQUESTED";
    await redisClient.flushAll();
    res.status(201).json({
      success: true,
      message: "Your request has been successfully sent for approval to admin",
      request: request.toJSON(),
    });
    setImmediate(async () => {
      try {
        await sendMail(req.body.email, status);
      } catch (error) {
        console.error("Error:", error);
      }
    });
  } catch (error) {
    res.status(500).json({ Error: error.message });
  }
};

exports.getallmaids = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const pagesize = Number(req.query.pagesize) || 10;
    const { search } = req.query;
    await redisClient.flushAll();
    const query = {};

    if (search) {
      if (/^[0-9a-fA-F]{24}$/.test(search)) {
        query._id = search;
      } else {
        const searchRegex = { $regex: search, $options: "i" };
        query.$or = [];
        query.$or.push({ jobrole: searchRegex });
        query.$or.push({ sex: searchRegex });
        query.$or.push({ age: isNaN(Number(search)) ? -1 : Number(search) });
        query.$or.push({ workinghours: searchRegex });
      }
    }
    const total = await maidmodel.countDocuments(query);
    const data = await maidmodel
      .find(query)
      .skip((page - 1) * pagesize)
      .limit(pagesize);

    const response = {
      data: data,
      page: page,
      pagesize: pagesize,
      total: total,
      totalpages: Math.ceil(total / pagesize),
    };

    res.status(200).json(response);
  } catch (error) {
    console.error("Error in getallmaids:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.getbyid = async (req, res) => {
  try {
    const maid = await MaidService.getmaidbyid(req.params.id);
    await redisClient.flushAll();
    res.status(200).json(maid);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.updatemaid = async (req, res) => {
  try {
    const maid = await MaidService.updatemaid(req.params.id, req.body);
    await redisClient.flushAll();
    res.status(200).json({ message: "Maid updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.deletemaid = async (req, res) => {
  try {
    await MaidService.deletemaid(req.params.id);
    await redisClient.flushAll();
    res.status(200).json({ message: "Maid deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.getmaidrequests = async (req, res) => {
  try {
    const maidrequests = await MaidService.getmaidrequests();
    res.status(200).json(maidrequests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.approverequeststatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updatedRequest = await MaidService.aproveRequestStatusChange(
      req.params.id,
      status
    );

    await redisClient.flushAll();

    res.status(200).json({
      success: true,
      message: `Request status updated to ${status} successfully`,
      data: updatedRequest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.rejectrequeststatus = async (req, res) => {
  try {
    const { reason } = req.body;
    const rejectedRequest = await MaidService.rejectrequeststatuschange(
      req.params.id,
      reason
    );
    await redisClient.flushAll();

    res.status(200).json({
      success: true,
      message: "Request rejected and removed from active maids if applicable",
      data: rejectedRequest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
