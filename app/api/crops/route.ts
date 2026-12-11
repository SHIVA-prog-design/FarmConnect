
import { NextResponse } from "next/server";
import pool from "@/lib/db";

// GET: Retrieve all crops
export async function GET() {
  try {
    const result = await pool.query(
      "SELECT * FROM crops ORDER BY id DESC"
    );

    return NextResponse.json({
      success: true,
      crops: result.rows,
    });
  } catch (error) {
    console.error("Error fetching crops:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch crops",
      },
      { status: 500 }
    );
  }
}

// POST: Add a new crop
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      personName,
      cropName,
      district,
      area,
      plantingDate,
      stage,
    } = body;

    if (
      !personName?.trim() ||
      !cropName?.trim() ||
      !district?.trim() ||
      !area ||
      Number(area) <= 0 ||
      !plantingDate ||
      !stage?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill in all fields correctly",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO crops
       (person_name, crop_name, district, area, planting_date, stage)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        personName.trim(),
        cropName.trim(),
        district.trim(),
        Number(area),
        plantingDate,
        stage.trim(),
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Crop saved successfully!",
      crop: result.rows[0],
    });
  } catch (error) {
    console.error("Error saving crop:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to save crop",
      },
      { status: 500 }
    );
  }
}

// PUT: Update an existing crop
export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const {
      id,
      personName,
      cropName,
      district,
      area,
      plantingDate,
      stage,
    } = body;

    if (
      !id ||
      !personName?.trim() ||
      !cropName?.trim() ||
      !district?.trim() ||
      !area ||
      Number(area) <= 0 ||
      !plantingDate ||
      !stage?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill in all fields correctly",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE crops
       SET person_name = $1,
           crop_name = $2,
           district = $3,
           area = $4,
           planting_date = $5,
           stage = $6
       WHERE id = $7
       RETURNING *`,
      [
        personName.trim(),
        cropName.trim(),
        district.trim(),
        Number(area),
        plantingDate,
        stage.trim(),
        id,
      ]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: "Crop not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Crop updated successfully!",
      crop: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating crop:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update crop",
      },
      { status: 500 }
    );
  }
}

// DELETE: Remove a crop
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Crop ID is required" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      "DELETE FROM crops WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: "Crop not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Crop deleted successfully!",
    });
  } catch (error) {
    console.error("Error deleting crop:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete crop",
      },
      { status: 500 }
    );
  }
}
