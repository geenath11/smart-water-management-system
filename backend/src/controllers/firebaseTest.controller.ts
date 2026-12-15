
import { Request, Response } from "express";

import {
  testFirestoreConnection,
  testRealtimeDatabaseConnection
} from "../services/firebaseTest.service.js";

export async function testFirebase(
  _req: Request,
  res: Response
): Promise<void> {
  const [firestoreResult, realtimeDatabaseResult] =
    await Promise.allSettled([
      testFirestoreConnection(),
      testRealtimeDatabaseConnection()
    ]);

  const firestoreStatus =
    firestoreResult.status === "fulfilled"
      ? {
          success: true,
          data: firestoreResult.value
        }
      : {
          success: false,
          error: firestoreResult.reason instanceof Error
            ? firestoreResult.reason.message
            : "Unknown Firestore error"
        };

  const realtimeDatabaseStatus =
    realtimeDatabaseResult.status === "fulfilled"
      ? {
          success: true,
          data: realtimeDatabaseResult.value
        }
      : {
          success: false,
          error: realtimeDatabaseResult.reason instanceof Error
            ? realtimeDatabaseResult.reason.message
            : "Unknown Realtime Database error"
        };

  const overallSuccess =
    firestoreStatus.success && realtimeDatabaseStatus.success;

  res.status(overallSuccess ? 200 : 500).json({
    success: overallSuccess,
    data: {
      firestore: firestoreStatus,
      realtimeDatabase: realtimeDatabaseStatus
    }
  });
}
