const LeadService = require("./leads.Service");
const ApiResponse = require("../../utils/ApiResponse");
const asyncHandler = require("../../utils/AsyncHandler");
const HTTP_STATUS = require("../../constants/httpStatus");
const { sequelize, Lead, State, FollowUp, Staff } = require("../../models");



class LeadController {
  static async checkUnique(req, res, next) {
    try {

      const { field, value, id } = req.query;

      const result = await LeadService.checkUnique(
        field,
        value,
        id || null
      );

      return res.status(200).json(result);

    } catch (error) {
      return res.status(400).json({
        unique: false,
        message: error.message || "Unable to validate field.",
      });
    }
  }

  static async getLeadsView(req, res, next) {
    try {
      const getloginuserid = req.user.id;
      const getloginuserRole = req.user.roles?.[0];





      const viewData = await LeadService.getLeadsViewData(
        getloginuserid,
        getloginuserRole,
        req.query
      );

      return res.render("leads/lead-list", {
        ...viewData,
        currentPath: req.path,
        getloginuserRole
      });

    } catch (error) {
      next(error);
    }
  }



  static leadsave = asyncHandler(async (req, res) => {
    const getloginuserid = req.user.id;
    const lead = await LeadService.saveLeads(req.body, getloginuserid);
    return res.redirect("/leads");
  });




  static leadProfile = asyncHandler(async (req, res) => {
    const { uuid } = req.params;

    if (!uuid) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "UUID is required");
    }

    const { lead, leadHistory } =
      await LeadService.getLeadProfileByUuid(uuid);

    return res.render("leads/lead-profile", {
      title: "Lead Profile",
      lead,
      leadHistory,
    });
  });




  static saveFollowups = asyncHandler(async (req, res) => {
    const loginUserId = req.user.id;

    await LeadService.saveFollowups(
      req.body,
      loginUserId
    );

    return res.redirect("/leads/followups");
  });




  static async getFollowUpMeetingsView(req, res, next) {
    try {
      const loginUserId = req.user.id;
      const role = req.user.roles?.[0];



      const viewData = await LeadService.getFollowUpMeetingsViewData(
        loginUserId,
        role,
        req.query
      );

      return res.render("leads/followups", {
        ...viewData,
        role,
      });

    } catch (error) {
      next(error);
    }
  }



  static async getLeadData(req, res, next) {
    try {
      const { uuid } = req.params;

      const lead = await Lead.findOne({
        where: {
          uuid
        }
      });


      if (!lead) {
        return res.status(404).json({
          success: false,
          message: "Lead not found"
        });
      }

      return res.status(200).json({
        success: true,
        data: lead
      });

    } catch (error) {
      next(error);
    }
  }












  static async getLeadById(req, res, next) {
    try {
      const { id, uuid } = req.params;

      const lead = await LeadService.getById(id);

      const states = await State.findAll({
        order: [["name", "ASC"]],
      });

      res.render("leads/lead-edit", {
        lead,
        states,
        uuid
      });

    } catch (error) {
      next(error);
    }
  }








  static async updateLead(req, res, next) {
    try {
      const roles = req.user.roles;

      const isAccountant = Array.isArray(roles)
        ? roles.includes("ACCOUNTANT")
        : roles === "ACCOUNTANT";

      await LeadService.updateLead(req.body);

      if (isAccountant) {
        return res.redirect("/deliveryChallan");
      }

      return res.redirect("/leads");
    } catch (error) {
      next(error);
    }
  }


  static async updateStatus(req, res, next) {
    try {
      const { id, status } = req.body;

      await LeadService.updateStatus({ id, status });

      res.redirect("/leads/followups");

    } catch (error) {
      next(error);
    }
  }


  static async deleteFollowUp(req, res) {
    try {
      const { id } = req.params;

      await LeadService.deleteFollowUp(id);
      return res.redirect("/leads/followups");

    } catch (error) {
      console.error(error);
      return res.redirect("/leads/followups");
    }
  }






  static async leadProjects(req, res, next) {
    try {
      const { id, uuid } = req.params;

      const leadProjects = await LeadService.leadProjectGetAll(id);

      return res.render("leads/lead-projects", {
        id,
        uuid,
        leadProjects,
      });
    } catch (error) {
      next(error);
    }
  }


  static async saveLeadProjects(req, res, next) {
    try {
      const { id, uuid } = req.params;
      const { project_id = [], project_name = [] } = req.body;

      await LeadService.saveLeadProjects(
        id,
        project_id,
        project_name
      );

      return res.redirect('/leads');
    } catch (error) {
      next(error);
    }
  }


  static async deleteLeadProject(req, res, next) {
    try {
      const { id, projectId } = req.params;

      await LeadService.deleteLeadProject(id, projectId);

      return res.json({
        success: true,
        message: "Project deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }





}

module.exports = LeadController;
