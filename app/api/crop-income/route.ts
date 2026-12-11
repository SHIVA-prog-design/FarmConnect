
import { NextResponse } from "next/server";
import pool from "@/lib/db";

// Check whether this crop belongs to this person
async function cropBelongsToPerson(
  cropName: string,
  personName: string
) {
  const result = await pool.query(
    `SELECT id FROM crops
     WHERE LOWER(TRIM(crop_name)) = LOWER(TRIM($1))
     AND LOWER(TRIM(person_name)) = LOWER(TRIM($2))
     LIMIT 1`,
    [cropName, personName]
  );

  return result.rows.length > 0;
}

// GET: Fetch all crop income records
export async function GET() {
  try {
    const result = await pool.query(
      `SELECT * FROM crop_income
       ORDER BY income_date DESC, id DESC`
    );

    return NextResponse.json({
      success: true,
      records: result.rows,
    });
  } catch (error) {
    console.error("Crop Income GET error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch crop income" },
      { status: 500 }
    );
  }
}

// POST: Add crop income
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      personName,
      cropName,
      incomeSource,
      description,
      amount,
      receivedAmount,
      date,
    } = body;

    if (
      !personName?.trim() ||
      !cropName?.trim() ||
      !incomeSource?.trim() ||
      !date ||
      amount === undefined ||
      amount === "" ||
      receivedAmount === undefined ||
      receivedAmount === ""
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const amountValue = Number(amount);
    const receivedValue = Number(receivedAmount);

    if (
      !Number.isFinite(amountValue) ||
      !Number.isFinite(receivedValue) ||
      amountValue <= 0 ||
      receivedValue < 0 ||
      receivedValue > amountValue
    ) {
      return NextResponse.json(
        { success: false, message: "Enter valid income and received amounts" },
        { status: 400 }
      );
    }

    const isRegistered = await cropBelongsToPerson(
      cropName,
      personName
    );

    if (!isRegistered) {
      return NextResponse.json(
        { success: false, message: "This crop is not registered under this person" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO crop_income
       (person_name, crop_name, income_source, description,
        amount, received_amount, income_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        personName.trim(),
        cropName.trim(),
        incomeSource.trim(),
        description?.trim() || null,
        amountValue,
        receivedValue,
        date,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Crop income added successfully",
      record: result.rows[0],
    });
  } catch (error) {
    console.error("Crop Income POST error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to add crop income" },
      { status: 500 }
    );
  }
}

// PUT: Update crop income
export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const {
      id,
      personName,
      cropName,
      incomeSource,
      description,
      amount,
      receivedAmount,
      date,
    } = body;

    if (
      !id ||
      !personName?.trim() ||
      !cropName?.trim() ||
      !incomeSource?.trim() ||
      !date ||
      amount === undefined ||
      amount === "" ||
      receivedAmount === undefined ||
      receivedAmount === ""
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const amountValue = Number(amount);
    const receivedValue = Number(receivedAmount);

    if (
      !Number.isFinite(amountValue) ||
      !Number.isFinite(receivedValue) ||
      amountValue <= 0 ||
      receivedValue < 0 ||
      receivedValue > amountValue
    ) {
      return NextResponse.json(
        { success: false, message: "Enter valid income and received amounts" },
        { status: 400 }
      );
    }

    const isRegistered = await cropBelongsToPerson(
      cropName,
      personName
    );

    if (!isRegistered) {
      return NextResponse.json(
        { success: false, message: "This crop is not registered under this person" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE crop_income
       SET person_name = $1,
           crop_name = $2,
           income_source = $3,
           description = $4,
           amount = $5,
           received_amount = $6,
           income_date = $7
       WHERE id = $8
       RETURNING *`,
      [
        personName.trim(),
        cropName.trim(),
        incomeSource.trim(),
        description?.trim() || null,
        amountValue,
        receivedValue,
        date,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Crop income record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Crop income updated successfully",
      record: result.rows[0],
    });
  } catch (error) {
    console.error("Crop Income PUT error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update crop income" },
      { status: 500 }
    );
  }
}

// DELETE: Delete crop income
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Income ID is required" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `DELETE FROM crop_income
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Crop income record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Crop income deleted successfully",
    });
  } catch (error) {
    console.error("Crop Income DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete crop income" },
      { status: 500 }
    );
  }
}
