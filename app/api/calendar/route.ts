
import { NextResponse } from "next/server";
import pool from "@/lib/db";

// GET: Fetch all calendar activities
export async function GET() {
  try {
    const result = await pool.query(
      "SELECT * FROM calendar_activities ORDER BY activity_date ASC, id DESC"
    );

    return NextResponse.json({
      success: true,
      activities: result.rows,
    });
  } catch (error) {
    console.error("Calendar GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch calendar activities" },
      { status: 500 }
    );
  }
}

// POST: Add a new calendar activity
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      personName,
      activityName,
      cropName,
      activityType,
      date,
      notes,
    } = body;

    if (
      !personName?.trim() ||
      !activityName ||
      !cropName ||
      !activityType ||
      !date
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO calendar_activities
       (person_name, activity_name, crop_name, activity_type, activity_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        personName.trim(),
        activityName,
        cropName,
        activityType,
        date,
        notes || null,
      ]
    );

    return NextResponse.json({
      success: true,
      activity: result.rows[0],
    });
  } catch (error) {
    console.error("Calendar POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save calendar activity" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a calendar activity
export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Activity ID is required" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      "DELETE FROM calendar_activities WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: "Activity not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Activity deleted successfully",
    });
  } catch (error) {
    console.error("Calendar DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete calendar activity" },
      { status: 500 }
    );
  }
}
