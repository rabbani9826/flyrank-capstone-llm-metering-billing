import { z } from "zod";
import { registerTenant } from "../services/tenantService.js";

const tenantSchema = z.object({
    name: z.string().trim().min(2).max(150),
    email: z.string().trim().email().max(255)
});

export async function createTenant(req, res) {
    try {
        // Validate request body
        const validation = tenantSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration details",
                errors: validation.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        const { name, email } = validation.data;

        // Register tenant
        const result = await registerTenant(name, email);

        return res.status(201).json({
            success: true,
            message: "Tenant registered successfully",
            data: result
        });

    } catch (error) {
        console.error("Tenant registration error:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "A tenant with this email already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Tenant registration failed"
        });
    }
}