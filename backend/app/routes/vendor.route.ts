import { Router } from "express";
import vendorController from "../controller/vendor.controller.js";

const router = Router();

router.post("/signup", vendorController.validateVendorSignup, vendorController.signup);
router.post("/login", vendorController.validateVendorLogin, vendorController.login);

router.post("/", vendorController.validateVendor, vendorController.createVendor);

router.get("/", vendorController.getAllVendors);

router.get("/:id", vendorController.getVendorById);

router.put("/:id", vendorController.validateVendor, vendorController.updateVendor);

router.delete("/:id", vendorController.deleteVendor);

router.get("/:id/stats", vendorController.getVendorStats);

router.get("/:id/rfps", vendorController.getVendorRFPs);

router.get("/rfp/:id", vendorController.getSentRFPById);

router.get("/:id/proposals", vendorController.getVendorProposals);

export default router;
