import type { Request, Response } from "express";
import { body, validationResult } from 'express-validator';
import { generateResponse } from "./llm.controller.js";
import { rfpPrompt } from "../prompts/rfp.prompt.js";
import crypto from "crypto";

import { User, RFP, SentRFP, Proposal } from "../models/index.js";

interface ParsedRFPItem {
    name: string;
    qty: number | null;
    specs: Record<string, any>;
    unit_budget_usd: number | null;
}

interface ParsedRFP {
    title: string | null;
    items: ParsedRFPItem[];
    total_budget_usd: number | null;
    delivery_days: number | null;
    payment_terms: string | null;
    warranty_months: number | null;
}

class UserRfpController {

    public validateRfpParser = [
        body('text')
            .trim()
            .notEmpty()
            .withMessage('RFP text is required')
            .isLength({ min: 10 })
            .withMessage('RFP text must be at least 10 characters long'),
        body('userId')
            .optional()
            .isMongoId()
            .withMessage('Invalid user ID format')
    ];

    private cleanLLMResponse = (response: string): string => {
        let cleaned = response.trim();
        
        cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, '');
        cleaned = cleaned.replace(/\n?```\s*$/i, '');
        
        return cleaned.trim();
    }

    public userRfpParser = async (req: Request, res: Response): Promise<void> => {
        try {

            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({ 
                    success: false, 
                    message: "Validation failed",
                    errors: errors.array() 
                });
                return;
            }

            const { text, userId } = req.body;

            if (userId) {
                const userExists = await User.findById(userId).select({ _id: 1 }).exec();

                if (!userExists) {
                    res.status(404).json({ 
                        success: false, 
                        message: "User not found" 
                    });
                    return;
                }
            }

            const formattedPrompt = rfpPrompt.replace('{{input}}', text);
            const llmResponse = await generateResponse(text, formattedPrompt);

            const cleanedResponse = this.cleanLLMResponse(llmResponse);

            let parsedRfp: ParsedRFP;
            try {
                parsedRfp = JSON.parse(cleanedResponse);
            } catch (parseError) {
                console.error("Failed to parse LLM response:", llmResponse);
                console.error("Cleaned response:", cleanedResponse);
                res.status(500).json({ 
                    success: false, 
                    message: "Failed to parse RFP structure",
                    details: "LLM returned invalid JSON" 
                });
                return;
            }

            if (!parsedRfp.items || !Array.isArray(parsedRfp.items) || parsedRfp.items.length === 0) {
                res.status(400).json({ 
                    success: false, 
                    message: "Invalid RFP structure: at least one item is required" 
                });
                return;
            }

            const referenceToken = crypto.randomBytes(16).toString('hex');

            const requirements = {
                items: parsedRfp.items,
                metadata: {
                    parsedAt: new Date().toISOString(),
                    itemCount: parsedRfp.items.length
                }
            };

            // Create RFP in MongoDB
            const rfpDoc = await RFP.create({
                title: parsedRfp.title || "Untitled RFP",
                descriptionRaw: text,
                requirements: requirements as any,
                budgetUsd: parsedRfp.total_budget_usd,
                deliveryDays: parsedRfp.delivery_days,
                paymentTerms: parsedRfp.payment_terms,
                warrantyMonths: parsedRfp.warranty_months,
                referenceToken,
                createdBy: userId || undefined
            });

            const populatedRfp = await rfpDoc.populate({
                path: 'createdBy',
                select: 'id name email username'
            });

            const rfp = {
                id: populatedRfp.id,
                title: populatedRfp.title,
                requirements: populatedRfp.requirements,
                budgetUsd: populatedRfp.budgetUsd,
                deliveryDays: populatedRfp.deliveryDays,
                paymentTerms: populatedRfp.paymentTerms,
                warrantyMonths: populatedRfp.warrantyMonths,
                referenceToken: populatedRfp.referenceToken,
                createdAt: populatedRfp.createdAt,
                createdBy: populatedRfp.createdBy
            };

            res.status(201).json({ 
                success: true, 
                message: "RFP parsed and saved successfully",
                data: {
                    rfp,
                    parsedStructure: parsedRfp
                }
            });

        } catch (error) {
            console.error("Error in userRfpParser:", error);
            
            if (error instanceof Error) {
                if (error.message.includes('Foreign key constraint')) {
                    res.status(400).json({ 
                        success: false, 
                        message: "Invalid user ID provided" 
                    });
                    return;
                }
            }

            res.status(500).json({ 
                success: false, 
                message: "Internal server error",
                details: process.env.NODE_ENV === 'development' 
                    ? (error instanceof Error ? error.message : 'Unknown error')
                    : undefined
            });
        }
    }

    public getUserRfps = async (req: Request, res: Response): Promise<void> => {
        try {
            const { userId } = req.params;
            const { limit = '20', page = '1', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

            if (!userId) {
                res.status(400).json({
                    success: false,
                    message: 'User ID is required'
                });
                return;
            }

            const userExists = await User.findById(userId).select({ _id: 1 }).exec();

            if (!userExists) {
                res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
                return;
            }

            const limitNum = parseInt(limit as string);
            const pageNum = parseInt(page as string);
            const skip = (pageNum - 1) * limitNum;

            const [rfpDocs, totalCount] = await Promise.all([
                RFP.find({ createdBy: userId })
                    .skip(skip)
                    .limit(limitNum)
                    .sort({ [sortBy as string]: (sortOrder as string) === 'asc' ? 1 : -1 })
                    .exec(),
                RFP.countDocuments({ createdBy: userId }).exec()
            ]);

            const rfpsWithCounts = await Promise.all(
                rfpDocs.map(async (rfp) => {
                    const [sentCount, proposalCount] = await Promise.all([
                        SentRFP.countDocuments({ rfp: rfp._id }).exec(),
                        Proposal.countDocuments({ rfp: rfp._id }).exec()
                    ]);

                    return {
                        id: rfp.id,
                        title: rfp.title,
                        descriptionRaw: rfp.descriptionRaw,
                        requirements: rfp.requirements,
                        budgetUsd: rfp.budgetUsd,
                        deliveryDays: rfp.deliveryDays,
                        paymentTerms: rfp.paymentTerms,
                        warrantyMonths: rfp.warrantyMonths,
                        referenceToken: rfp.referenceToken,
                        createdAt: rfp.createdAt,
                        _count: {
                            sentRfps: sentCount,
                            proposals: proposalCount
                        }
                    };
                })
            );

            res.status(200).json({
                success: true,
                data: {
                    rfps: rfpsWithCounts,
                    pagination: {
                        page: pageNum,
                        limit: limitNum,
                        total: totalCount,
                        totalPages: Math.ceil(totalCount / limitNum)
                    }
                }
            });

        } catch (error) {
            console.error('Error fetching user RFPs:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                details: process.env.NODE_ENV === 'development'
                    ? (error instanceof Error ? error.message : 'Unknown error')
                    : undefined
            });
        }
    }

    public async getRFPById(req: Request, res: Response) {
        try {
            const { rfpId } = req.params;

            if (!rfpId) {
                res.status(400).json({
                    success: false,
                    message: 'RFP ID is required'
                });
                return;
            }

            const rfpDoc = await RFP.findById(rfpId).exec();

            if (!rfpDoc) {
                res.status(404).json({
                    success: false,
                    message: 'RFP not found'
                });
                return;
            }

            const [sentCount, proposalCount] = await Promise.all([
                SentRFP.countDocuments({ rfp: rfpDoc._id }).exec(),
                Proposal.countDocuments({ rfp: rfpDoc._id }).exec()
            ]);

            const rfp = {
                id: rfpDoc.id,
                title: rfpDoc.title,
                descriptionRaw: rfpDoc.descriptionRaw,
                requirements: rfpDoc.requirements,
                budgetUsd: rfpDoc.budgetUsd,
                deliveryDays: rfpDoc.deliveryDays,
                paymentTerms: rfpDoc.paymentTerms,
                warrantyMonths: rfpDoc.warrantyMonths,
                referenceToken: rfpDoc.referenceToken,
                createdAt: rfpDoc.createdAt,
                _count: {
                    sentRfps: sentCount,
                    proposals: proposalCount
                }
            };

            res.status(200).json({
                success: true,
                data: { rfp }
            });

        } catch (error) {
            console.error('Error fetching RFP:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                details: process.env.NODE_ENV === 'development'
                    ? (error instanceof Error ? error.message : 'Unknown error')
                    : undefined
            });
        }
    }
}

export default new UserRfpController();
