
import { NextResponse } from "next/server";
import pool from "@/lib/db";

// GET: Retrieve all fertilizer records
export async function GET() {
  try {
    const result = await pool.query(
      "SELECT * FROM fertilizers ORDER BY id DESC"
    );

    return NextResponse.json({
      success: true,
      records: result.rows,
    });
  } catch (error) {
    console.error("Error fetching fertilizer records:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch fertilizer records" },
      { status: 500 }
    );
  }
}

// POST: Add a fertilizer record
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      personName,
      cropName,
      fertilizerName,
      quantity,
      totalCost,
      date,
      remarks,
    } = body;

    const quantityValue = Number(quantity);
    const costValue = Number(totalCost);

    if (
      !personName?.trim() ||
      !cropName ||
      !fertilizerName?.trim() ||
      quantity === "" ||
      !Number.isFinite(quantityValue) ||
      quantityValue <= 0 ||
      totalCost === "" ||
      !Number.isFinite(costValue) ||
      costValue < 0 ||
      !date
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter valid details in all required fields" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO fertilizers
       (person_name, crop_name, fertilizer_name, quantity, total_cost, application_date, remarks)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        personName.trim(),
        cropName,
        fertilizerName.trim(),
        quantityValue,
        costValue,
        date,
        remarks || null,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Fertilizer record saved successfully!",
      record: result.rows[0],
    });
  } catch (error) {
    console.error("Error saving fertilizer record:", error);

    return NextResponse.json(
      { success: false, message: "Failed to save fertilizer record" },
      { status: 500 }
    );
  }
}

// PUT: Update an existing fertilizer record
export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const {
      id,
      personName,
      cropName,
      fertilizerName,
      quantity,
      totalCost,
      date,
      remarks,
    } = body;

    const quantityValue = Number(quantity);
    const costValue = Number(totalCost);

    if (
      !id ||
      !personName?.trim() ||
      !cropName ||
      !fertilizerName?.trim() ||
      quantity === "" ||
      !Number.isFinite(quantityValue) ||
      quantityValue <= 0 ||
      totalCost === "" ||
      !Number.isFinite(costValue) ||
      costValue < 0 ||
      !date
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter valid details in all required fields" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE fertilizers
       SET person_name = $1,
           crop_name = $2,
           fertilizer_name = $3,
           quantity = $4,
           total_cost = $5,
           application_date = $6,
           remarks = $7
       WHERE id = $8
       RETURNING *`,
      [
        personName.trim(),
        cropName,
        fertilizerName.trim(),
        quantityValue,
        costValue,
        date,
        remarks || null,
        id,
      ]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: "Fertilizer record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Fertilizer record updated successfully!",
      record: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating fertilizer record:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update fertilizer record" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a fertilizer record
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Record ID is required" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      "DELETE FROM fertilizers WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: "Record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Fertilizer record deleted successfully!",
    });
  } catch (error) {
    console.error("Error deleting fertilizer record:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete fertilizer record" },
      { status: 500 }
    );
  }
}
