const router = require("express").Router();

const LeadController = require("./leads.Controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

// Check Unique
router.get(
    "/check-unique",
    authMiddleware,
    permissionMiddleware("LEAD_CREATE"),
    LeadController.checkUnique
);

// Leads List
router.get(
    "/",
    authMiddleware,
    permissionMiddleware("LEAD_VIEW"),
    LeadController.getLeadsView
);

// Lead Data
router.get(
    "/leadData/:uuid",
    authMiddleware,
    permissionMiddleware("LEAD_VIEW"),
    LeadController.getLeadData
);

// Create Lead
router.post(
    "/lead-save",
    authMiddleware,
    permissionMiddleware("LEAD_CREATE"),
    LeadController.leadsave
);

// Lead Profile
router.get(
    "/profile/:id/:uuid",
    authMiddleware,
    permissionMiddleware("LEAD_PROFILE_VIEW"),
    LeadController.leadProfile
);

// Follow-ups
router.get(
    "/followups",
    authMiddleware,
    permissionMiddleware("FOLLOWUP_VIEW"),
    LeadController.getFollowUpMeetingsView
);

router.post(
    "/save-followups",
    authMiddleware,
    permissionMiddleware("FOLLOWUP_CREATE"),
    LeadController.saveFollowups
);

router.post(
    "/followups/update-status",
    authMiddleware,
    permissionMiddleware("FOLLOWUP_EDIT"),
    LeadController.updateStatus
);

router.post(
    "/followups/delete/:id",
    authMiddleware,
    permissionMiddleware("FOLLOWUP_DELETE"),
    LeadController.deleteFollowUp
);

// Edit Lead
router.get(
    "/edit/:id/:uuid",
    authMiddleware,
    permissionMiddleware("LEAD_EDIT"),
    LeadController.getLeadById
);




router.post(
    "/update-lead",
    authMiddleware,
    permissionMiddleware("LEAD_EDIT"),
    LeadController.updateLead
);







router.get(
    "/lead-projects/:id/:uuid",
    authMiddleware,
    permissionMiddleware("LEAD_EDIT"),
    LeadController.leadProjects
);

router.post(
    "/lead-projects/:id/:uuid",
    authMiddleware,
    permissionMiddleware("LEAD_EDIT"),
    LeadController.saveLeadProjects
);

router.delete(
    "/lead-projects/:id/:projectId",
    authMiddleware,
    permissionMiddleware("LEAD_EDIT"),
    LeadController.deleteLeadProject
);





module.exports = router;