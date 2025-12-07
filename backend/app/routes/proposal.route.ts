import { Router } from "express";
import proposalController from "../controller/proposal.controller.js";

const router = Router();

router.get("/user/:userId", proposalController.validateGetProposals, proposalController.getProposalsForUser);

router.get("/rfp/:rfpId", proposalController.validateGetProposals, proposalController.getProposalsByRFP);

router.get("/:proposalId", proposalController.getProposalById);

router.get("/compare/:rfpId", proposalController.compareProposals);

export default router;
