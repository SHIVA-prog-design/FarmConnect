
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

// GET: Fetch all crop expenses
export async function GET() {
  try {
    const result = await pool.query(
      `SELECT * FROM crop_expenses
       ORDER BY expense_date DESC, id DESC`
    );

    return NextResponse.json({
      success: true,
      records: result.rows,
    });
  } catch (error) {
    console.error("Crop Expenses GET error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch crop expenses" },
      { status: 500 }
    );
  }
}

// POST: Add a crop expense
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      personName,
      cropName,
      expenseCategory,
      description,
      amount,
      paidAmount,
      date,
    } = body;

    if (
      !personName?.trim() ||
      !cropName?.trim() ||
      !expenseCategory?.trim() ||
      !date ||
      amount === undefined ||
      amount === "" ||
      paidAmount === undefined ||
      paidAmount === ""
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const amountValue = Number(amount);
    const paidValue = Number(paidAmount);

    if (
      !Number.isFinite(amountValue) ||
      !Number.isFinite(paidValue) ||
      amountValue <= 0 ||
      paidValue < 0 ||
      paidValue > amountValue
    ) {
      return NextResponse.json(
        { success: false, message: "Enter valid expense and paid amounts" },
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
      `INSERT INTO crop_expenses
       (person_name, crop_name, expense_category, description,
        amount, paid_amount, expense_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        personName.trim(),
        cropName.trim(),
        expenseCategory.trim(),
        description?.trim() || null,
        amountValue,
        paidValue,
        date,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Crop expense added successfully",
      record: result.rows[0],
    });
  } catch (error) {
    console.error("Crop Expenses POST error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to add crop expense" },
      { status: 500 }
    );
  }
}

// PUT: Update a crop expense
export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const {
      id,
      personName,
      cropName,
      expenseCategory,
      description,
      amount,
      paidAmount,
      date,
    } = body;

    if (
      !id ||
      !personName?.trim() ||
      !cropName?.trim() ||
      !expenseCategory?.trim() ||
      !date ||
      amount === undefined ||
      amount === "" ||
      paidAmount === undefined ||
      paidAmount === ""
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const amountValue = Number(amount);
    const paidValue = Number(paidAmount);

    if (
      !Number.isFinite(amountValue) ||
      !Number.isFinite(paidValue) ||
      amountValue <= 0 ||
      paidValue < 0 ||
      paidValue > amountValue
    ) {
      return NextResponse.json(
        { success: false, message: "Enter valid expense and paid amounts" },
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
      `UPDATE crop_expenses
       SET person_name = $1,
           crop_name = $2,
           expense_category = $3,
           description = $4,
           amount = $5,
           paid_amount = $6,
           expense_date = $7
       WHERE id = $8
       RETURNING *`,
      [
        personName.trim(),
        cropName.trim(),
        expenseCategory.trim(),
        description?.trim() || null,
        amountValue,
        paidValue,
        date,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Crop expense record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Crop expense updated successfully",
      record: result.rows[0],
    });
  } catch (error) {
    console.error("Crop Expenses PUT error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update crop expense" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a crop expense
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Expense ID is required" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `DELETE FROM crop_expenses
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Crop expense record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Crop expense deleted successfully",
    });
  } catch (error) {
    console.error("Crop Expenses DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete crop expense" },
      { status: 500 }
    );
  }
}
