import type { Request, Response } from "express";
import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { Vendor, SentRFP, Proposal, RFP } from "../models/index.js";

class VendorController {
  public validateVendorSignup = [
    body("name")
      .trim()
      .isLength({ min: 2 })
      .withMessage("Vendor name must be at least 2 characters"),
    body("contactEmail")
      .isEmail()
      .normalizeEmail()
      .withMessage("Invalid email address"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters long")
      .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])/)
      .withMessage(
        "Password must include uppercase, lowercase, number and special character"
      ),
    body("phone")
      .optional()
      .trim()
      .isLength({ min: 10 })
      .withMessage("Phone number must be at least 10 characters"),
    body("notes").optional().trim(),
    body("vendorMeta")
      .optional()
      .isObject()
      .withMessage("vendorMeta must be a valid JSON object"),
  ];

  public validateVendorLogin = [
    body("contactEmail")
      .isEmail()
      .normalizeEmail()
      .withMessage("Invalid email address"),
    body("password").notEmpty().withMessage("Password is required"),
  ];

  public validateVendor = [
    body("name")
      .trim()
      .isLength({ min: 2 })
      .withMessage("Vendor name must be at least 2 characters"),
    body("contactEmail")
      .isEmail()
      .normalizeEmail()
      .withMessage("Invalid email address"),
    body("phone")
      .optional()
      .trim()
      .isLength({ min: 10 })
      .withMessage("Phone number must be at least 10 characters"),
    body("notes").optional().trim(),
    body("vendorMeta")
      .optional()
      .isObject()
      .withMessage("vendorMeta must be a valid JSON object"),
  ];

  public async signup(req: Request, res: Response) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        errors: errors.array(),
      });
      return;
    }

    const { name, contactEmail, password, phone, notes, vendorMeta } = req.body;

    try {
      const existingVendor = await Vendor.findOne({ contactEmail }).exec();

      if (existingVendor) {
        res.status(409).json({
          success: false,
          message: "Vendor with this email already exists",
        });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newVendorDoc = await Vendor.create({
        name,
        contactEmail,
        password: hashedPassword,
        phone: phone || null,
        notes: notes || null,
        vendorMeta: vendorMeta || null,
      });

      const newVendor = {
        id: newVendorDoc.id,
        name: newVendorDoc.name,
        contactEmail: newVendorDoc.contactEmail,
        phone: newVendorDoc.phone,
        notes: newVendorDoc.notes,
        vendorMeta: newVendorDoc.vendorMeta,
        createdAt: newVendorDoc.createdAt,
      };

      const secret = process.env.JWT_SECRET;
      if (!secret) {
        console.error("JWT_SECRET is not set");
        res.status(500).json({
          success: false,
          message: "Internal server error",
        });
        return;
      }

      const token = jwt.sign(
        { vendorId: newVendor.id, type: "vendor" },
        secret,
        { expiresIn: "7d" }
      );

      res.status(201).json({
        success: true,
        message: "Vendor registered successfully",
        data: {
          vendor: newVendor,
          token,
        },
      });
    } catch (error) {
      console.error("Vendor signup error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async login(req: Request, res: Response) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        errors: errors.array(),
      });
      return;
    }

    const { contactEmail, password } = req.body;

    try {
      const vendor = await Vendor.findOne({ contactEmail }).exec();

      if (!vendor) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
        return;
      }

      const isPasswordValid = await bcrypt.compare(password, vendor.password);

      if (!isPasswordValid) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
        return;
      }

      const secret = process.env.JWT_SECRET;
      if (!secret) {
        console.error("JWT_SECRET is not set");
        res.status(500).json({
          success: false,
          message: "Internal server error",
        });
        return;
      }

      const token = jwt.sign(
        { vendorId: vendor.id, type: "vendor" },
        secret,
        { expiresIn: "7d" }
      );

      const { password: _, ...vendorObj } = vendor.toObject();

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          vendor: {
            ...vendorObj,
            id: vendor.id,
          },
          token,
        },
      });
    } catch (error) {
      console.error("Vendor login error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async createVendor(req: Request, res: Response) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        errors: errors.array(),
      });
      return;
    }

    const { name, contactEmail, phone, notes, vendorMeta, password } = req.body;

    try {
      const existingVendor = await Vendor.findOne({ contactEmail }).exec();

      if (existingVendor) {
        res.status(409).json({
          success: false,
          message: "Vendor with this email already exists",
        });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newVendor = await Vendor.create({
        name,
        contactEmail,
        password: hashedPassword,
        phone: phone || null,
        notes: notes || null,
        vendorMeta: vendorMeta || null,
      });

      res.status(201).json({
        success: true,
        message: "Vendor created successfully",
        data: newVendor,
      });
    } catch (error) {
      console.error("Create vendor error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async getAllVendors(req: Request, res: Response) {
    try {
      const { page = "1", limit = "10", search = "" } = req.query;
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      let filter: any = {};

      if (search && typeof search === "string") {
        filter = {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { contactEmail: { $regex: search, $options: "i" } },
          ],
        };
      }

      const [vendorDocs, totalCount] = await Promise.all([
        Vendor.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .exec(),
        Vendor.countDocuments(filter).exec(),
      ]);

      // emulate Prisma _count: sentRfps, proposals
      const vendorsWithCounts = await Promise.all(
        vendorDocs.map(async (vendor) => {
          const [sentCount, proposalCount] = await Promise.all([
            SentRFP.countDocuments({ vendor: vendor._id }).exec(),
            Proposal.countDocuments({ vendor: vendor._id }).exec(),
          ]);

          return {
            ...vendor.toObject(),
            id: vendor.id,
            _count: {
              sentRfps: sentCount,
              proposals: proposalCount,
            },
          };
        })
      );

      res.status(200).json({
        success: true,
        data: {
          vendors: vendorsWithCounts,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limitNum),
          },
        },
      });
    } catch (error) {
      console.error("Get vendors error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async getVendorById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: "Vendor ID is required",
        });
        return;
      }

      const vendorDoc = await Vendor.findById(id).exec();

      if (!vendorDoc) {
        res.status(404).json({
          success: false,
          message: "Vendor not found",
        });
        return;
      }

      const [sentRfps, proposals, sentCount, proposalCount] = await Promise.all(
        [
          SentRFP.find({ vendor: id })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate({
              path: "rfp",
              select: "id title createdAt",
            })
            .exec(),
          Proposal.find({ vendor: id })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate({
              path: "rfp",
              select: "id title",
            })
            .exec(),
          SentRFP.countDocuments({ vendor: id }).exec(),
          Proposal.countDocuments({ vendor: id }).exec(),
        ]
      );

      const vendor = {
        ...vendorDoc.toObject(),
        id: vendorDoc.id,
        sentRfps,
        proposals,
        _count: {
          sentRfps: sentCount,
          proposals: proposalCount,
        },
      };

      res.status(200).json({
        success: true,
        data: vendor,
      });
    } catch (error) {
      console.error("Get vendor by ID error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async updateVendor(req: Request, res: Response) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        errors: errors.array(),
      });
      return;
    }

    try {
      const { id } = req.params;
      const { name, contactEmail, phone, notes, vendorMeta } = req.body;

      if (!id) {
        res.status(400).json({
          success: false,
          message: "Vendor ID is required",
        });
        return;
      }

      const existingVendor = await Vendor.findById(id).exec();

      if (!existingVendor) {
        res.status(404).json({
          success: false,
          message: "Vendor not found",
        });
        return;
      }

      if (contactEmail && contactEmail !== existingVendor.contactEmail) {
        const emailTaken = await Vendor.findOne({
          contactEmail,
          _id: { $ne: id },
        }).exec();

        if (emailTaken) {
          res.status(409).json({
            success: false,
            message: "Email is already associated with another vendor",
          });
          return;
        }
      }

      const updateData: any = {};
      if (name) updateData.name = name;
      if (contactEmail) updateData.contactEmail = contactEmail;
      if (phone !== undefined) updateData.phone = phone;
      if (notes !== undefined) updateData.notes = notes;
      if (vendorMeta !== undefined) updateData.vendorMeta = vendorMeta;

      const updatedVendor = await Vendor.findByIdAndUpdate(id, updateData, {
        new: true,
      }).exec();

      res.status(200).json({
        success: true,
        message: "Vendor updated successfully",
        data: updatedVendor,
      });
    } catch (error) {
      console.error("Update vendor error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async deleteVendor(req: Request, res: Response) {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: "Vendor ID is required",
        });
        return;
      }

      const [existingVendor, sentRfpsCount, proposalsCount] =
        await Promise.all([
          Vendor.findById(id).exec(),
          SentRFP.countDocuments({ vendor: id }).exec(),
          Proposal.countDocuments({ vendor: id }).exec(),
        ]);

      if (!existingVendor) {
        res.status(404).json({
          success: false,
          message: "Vendor not found",
        });
        return;
      }

      if (sentRfpsCount > 0 || proposalsCount > 0) {
        res.status(400).json({
          success: false,
          message: "Cannot delete vendor with existing RFPs or proposals",
          data: {
            sentRfps: sentRfpsCount,
            proposals: proposalsCount,
          },
        });
        return;
      }

      await Vendor.findByIdAndDelete(id).exec();

      res.status(200).json({
        success: true,
        message: "Vendor deleted successfully",
      });
    } catch (error) {
      console.error("Delete vendor error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async getVendorStats(req: Request, res: Response) {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: "Vendor ID is required",
        });
        return;
      }

      const vendor = await Vendor.findById(id).exec();

      if (!vendor) {
        res.status(404).json({
          success: false,
          message: "Vendor not found",
        });
        return;
      }

      const [sentRfps, proposals] = await Promise.all([
        SentRFP.find({ vendor: id })
          .sort({ sentAt: -1 })
          .limit(3)
          .populate({
            path: "rfp",
            select: "title",
          })
          .exec(),
        Proposal.find({ vendor: id }).exec(),
      ]);

      const totalRfpsSent = sentRfps.length;

      const rfpStatusCounts = sentRfps.reduce(
        (acc: Record<string, number>, rfp: any) => {
          const status = rfp.status || "UNKNOWN";
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );

      const totalProposals = proposals.length;

      const avgProposalPrice =
        proposals.length > 0
          ? proposals.reduce(
              (sum: number, p: any) => sum + (Number(p.priceUsd) || 0),
              0
            ) / proposals.length
          : 0;

      const avgCompletenessScore =
        proposals.length > 0
          ? proposals.reduce(
              (sum: number, p: any) =>
                sum + (p.completenessScore || 0),
              0
            ) / proposals.length
          : 0;

      res.status(200).json({
        success: true,
        data: {
          vendorId: id,
          vendorName: vendor.name,
          stats: {
            totalRfpsSent,
            rfpStatusBreakdown: rfpStatusCounts,
            totalProposals,
            averageProposalPrice: avgProposalPrice.toFixed(2),
            averageCompletenessScore: avgCompletenessScore.toFixed(2),
            responseRate:
              totalRfpsSent > 0
                ? ((totalProposals / totalRfpsSent) * 100).toFixed(2) + "%"
                : "0%",
            recentRfps: sentRfps,
          },
        },
      });
    } catch (error) {
      console.error("Get vendor stats error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async getVendorRFPs(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;

      if (!id) {
        res.status(400).json({
          success: false,
          message: "Vendor ID is required",
        });
        return;
      }

      const vendor = await Vendor.findById(id).exec();

      if (!vendor) {
        res.status(404).json({
          success: false,
          message: "Vendor not found",
        });
        return;
      }

      const [rfps, total] = await Promise.all([
        SentRFP.find({ vendor: id })
          .sort({ sentAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate({
            path: "rfp",
            select: "id title budgetUsd deliveryDays requirements createdBy",
            populate: {
              path: "createdBy",
              select: "name email",
            },
          })
          .exec(),
        SentRFP.countDocuments({ vendor: id }).exec(),
      ]);

      res.status(200).json({
        success: true,
        data: {
          rfps,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        },
      });
    } catch (error) {
      console.error("Get vendor RFPs error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async getSentRFPById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: "Sent RFP ID is required",
        });
        return;
      }

      const sentRfp = await SentRFP.findById(id)
        .populate({
          path: "rfp",
          select:
            "id title descriptionRaw requirements budgetUsd deliveryDays paymentTerms warrantyMonths createdAt createdBy",
          populate: {
            path: "createdBy",
            select: "id name email",
          },
        })
        .populate({
          path: "vendor",
          select: "id name contactEmail",
        })
        .exec();

      if (!sentRfp) {
        res.status(404).json({
          success: false,
          message: "Sent RFP not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { sentRfp },
      });
    } catch (error) {
      console.error("Get sent RFP error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  public async getVendorProposals(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;

      if (!id) {
        res.status(400).json({
          success: false,
          message: "Vendor ID is required",
        });
        return;
      }

      const vendor = await Vendor.findById(id).exec();

      if (!vendor) {
        res.status(404).json({
          success: false,
          message: "Vendor not found",
        });
        return;
      }

      const [proposals, total] = await Promise.all([
        Proposal.find({ vendor: id })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate({
            path: "rfp",
            select: "title createdBy",
            populate: {
              path: "createdBy",
              select: "name email",
            },
          })
          .exec(),
        Proposal.countDocuments({ vendor: id }).exec(),
      ]);

      res.status(200).json({
        success: true,
        data: {
          proposals,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        },
      });
    } catch (error) {
      console.error("Get vendor proposals error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
}

export default new VendorController();
