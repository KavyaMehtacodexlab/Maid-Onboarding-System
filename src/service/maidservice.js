const maidmodel = require("../model/maidmodel");
const { RequestModel, ActionModel } = require("../model/requests.model");
const request = require("../utils/status");

const ALLOWED_TRANSITIONS = Object.freeze({
  [request.BusinessRequestStatus.REQUESTED]: new Set([
    request.BusinessRequestStatus.WORK_IN_PROGRESS,
  ]),
  [request.BusinessRequestStatus.WORK_IN_PROGRESS]: new Set([
    request.BusinessRequestStatus.CLOSED,
    request.BusinessRequestStatus.REJECTED,
  ]),
  [request.BusinessRequestStatus.REJECTED]: new Set([
    request.BusinessRequestStatus.CLOSED,
  ]),
  [request.BusinessRequestStatus.CLOSED]: new Set([
    request.BusinessRequestStatus.REJECTED,
  ]),
});

class MaidService {
  async createmaid(data, nextRequestNo) {
    try {
      data.request_no = nextRequestNo;
      data.status = request.BusinessRequestStatus.REQUESTED;
      return await RequestModel.create(data);
    } catch (error) {
      throw new Error("error: " + error.message);
    }
  }

  async getpagemaids(page = 1, pagesize = 10) {
    const currentPage = Math.max(Number(page) || 1, 1);
    const limitSize = Math.min(Math.max(Number(pagesize) || 10, 1), 100);
    const skip = (currentPage - 1) * limitSize;

    const [maid, total] = await Promise.all([
      maidmodel.find().skip(skip).limit(limitSize),
      maidmodel.countDocuments(),
    ]);

    return {
      data: maid,
      page: currentPage,
      pagesize: limitSize,
      total: total,
      totalpages: Math.ceil(total / limitSize),
    };
  }

  async getallmaids() {
    try {
      return await maidmodel.find();
    } catch (error) {
      throw new Error("error fetching maids: " + error.message);
    }
  }

  async getmaidbyid(id) {
    try {
      return await maidmodel.findById(id);
    } catch (error) {
      throw new Error("error fetching maid by ID:" + error.message);
    }
  }

  async updatemaid(id, data) {
    try {
      return await maidmodel.findByIdAndUpdate(id, data, { new: true });
    } catch (error) {
      throw new Error("error updating maid info:" + error.message);
    }
  }

  async deletemaid(id) {
    try {
      return await maidmodel.findByIdAndDelete(id);
    } catch (error) {
      throw new Error("error deleteing maid info:" + error.message);
    }
  }

  async getmaidrequests() {
    try {
      return await RequestModel.find().sort({ created_at: -1 });
    } catch (error) {
      throw new Error("error fetching maid requests: " + error.message);
    }
  }

  async aproveRequestStatusChange(request_no, newStatus) {
    try {
      const foundRequest = await RequestModel.findOne({ request_no });
      if (!foundRequest) throw new Error("Request not found");

      const currentStatus = foundRequest.status.toUpperCase();
      const targetStatus = newStatus.toUpperCase();

      const transitions = ALLOWED_TRANSITIONS[currentStatus];

      if (!transitions || !transitions.has(targetStatus)) {
        throw new Error(
          `Invalid transition from ${currentStatus} to ${targetStatus}`
        );
      }

      if (targetStatus === "CLOSED") {
        const maidData = foundRequest.toObject();
        delete maidData._id;
        await maidmodel.findOneAndUpdate(
          { aadharnumber: foundRequest.aadharnumber },
          maidData,
          { upsert: true }
        );
      }

      foundRequest.status = targetStatus;
      await foundRequest.save();

      await ActionModel.create({
        request_no: foundRequest.request_no,
        status: targetStatus,
        reason: "Status updated by admin",
      });

      return foundRequest;
    } catch (error) {
      throw new Error("Error updating request status: " + error.message);
    }
  }

  async rejectrequeststatuschange(request_no, reason) {
    try {
      const businessRequest = await RequestModel.findOne({ request_no });
      if (!businessRequest) throw new Error("Request not found");

      const rejectedStatus = StatusHelper.BusinessRequestStatus.REJECTED;
      await maidmodel.findOneAndDelete({
        aadharnumber: businessRequest.aadharnumber,
      });

      businessRequest.status = rejectedStatus;
      businessRequest.rejection_reason = reason;
      await businessRequest.save();

      await ActionModel.create({
        request_no: businessRequest.request_no,
        status: rejectedStatus,
        reason: reason,
      });

      return businessRequest;
    } catch (error) {
      throw new Error("Error rejecting request: " + error.message);
    }
  }
}

module.exports = new MaidService();
