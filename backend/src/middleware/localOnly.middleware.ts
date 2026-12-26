
import type { Request, Response, NextFunction } from "express";

export function localOnlyMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const remoteAddress = req.socket.remoteAddress;

    const allowedAddresses = [
        "127.0.0.1",
        "::1",
        "::ffff:127.0.0.1"
    ];

    if (!remoteAddress || !allowedAddresses.includes(remoteAddress)) {
        res.status(403).json({
            success: false,
            message: "Simulation controls are only available locally."
        });
        return;
    }

    next();
}
