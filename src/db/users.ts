import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { complaints, users, waterObservations } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getObservationsForFirebaseUid(uid: string) {
  try {
    return await db
      .select({
        id: waterObservations.id,
        observationKey: waterObservations.observationKey,
        localityId: waterObservations.localityId,
        localityName: waterObservations.localityName,
        observerName: waterObservations.observerName,
        waterSource: waterObservations.waterSource,
        ph: waterObservations.ph,
        tds: waterObservations.tds,
        turbidity: waterObservations.turbidity,
        residualChlorine: waterObservations.residualChlorine,
        notes: waterObservations.notes,
        createdAt: waterObservations.createdAt,
      })
      .from(waterObservations)
      .innerJoin(users, eq(waterObservations.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(waterObservations.createdAt))
      .limit(50);
  } catch (error) {
    console.error('Database observations read failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export interface CreateObservationSqlInput {
  observationKey: string;
  localityId: string;
  localityName: string;
  observerName: string;
  waterSource: string;
  ph: number;
  tds: number;
  turbidity: number;
  residualChlorine: number;
  notes?: string;
}

export async function createObservationRecord(
  userId: number,
  input: CreateObservationSqlInput
) {
  try {
    const result = await db
      .insert(waterObservations)
      .values({
        observationKey: input.observationKey,
        userId,
        localityId: input.localityId,
        localityName: input.localityName,
        observerName: input.observerName,
        waterSource: input.waterSource,
        ph: input.ph,
        tds: Math.round(input.tds),
        turbidity: input.turbidity,
        residualChlorine: input.residualChlorine,
        notes: input.notes || null,
      })
      .onConflictDoNothing({ target: waterObservations.observationKey })
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database observation insert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getComplaintsForFirebaseUid(uid: string) {
  try {
    return await db
      .select({
        id: complaints.id,
        referenceCode: complaints.referenceCode,
        reporterName: complaints.reporterName,
        address: complaints.address,
        localityId: complaints.localityId,
        localityName: complaints.localityName,
        taluk: complaints.taluk,
        district: complaints.district,
        category: complaints.category,
        assignedDepartment: complaints.assignedDepartment,
        urgency: complaints.urgency,
        waterSource: complaints.waterSource,
        affectedHouseholds: complaints.affectedHouseholds,
        description: complaints.description,
        status: complaints.status,
        adminNotes: complaints.adminNotes,
        createdAt: complaints.createdAt,
        updatedAt: complaints.updatedAt,
      })
      .from(complaints)
      .innerJoin(users, eq(complaints.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(complaints.createdAt))
      .limit(50);
  } catch (error) {
    console.error('Database complaints read failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export interface CreateComplaintSqlInput {
  referenceCode: string;
  reporterName: string;
  address?: string;
  localityId: string;
  localityName: string;
  taluk?: string;
  district?: string;
  category: string;
  assignedDepartment?: string;
  urgency: string;
  waterSource: string;
  affectedHouseholds: number;
  description: string;
}

export async function createComplaintRecord(
  userId: number,
  input: CreateComplaintSqlInput
) {
  try {
    const result = await db
      .insert(complaints)
      .values({
        referenceCode: input.referenceCode,
        userId,
        reporterName: input.reporterName,
        address: input.address || null,
        localityId: input.localityId,
        localityName: input.localityName,
        taluk: input.taluk || null,
        district: input.district || null,
        category: input.category,
        assignedDepartment: input.assignedDepartment || null,
        urgency: input.urgency,
        waterSource: input.waterSource,
        affectedHouseholds: Math.max(1, Math.round(input.affectedHouseholds)),
        description: input.description,
        status: 'Pending',
      })
      .onConflictDoNothing({ target: complaints.referenceCode })
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database complaint insert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
