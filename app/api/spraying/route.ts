
import { NextResponse } from "next/server";
import pool from "../../../lib/db";

// GET: Fetch all spraying records
export async function GET() {
  try {
    const result = await pool.query(
      "SELECT * FROM spraying ORDER BY spraying_date DESC, id DESC"
    );

    return NextResponse.json({
      success: true,
      records: result.rows,
    });
  } catch (error) {
    console.error("Spraying GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch spraying records" },
      { status: 500 }
    );
  }
}

// Check whether this crop belongs to the entered person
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

// Validate spraying form data
function validateSprayingData(body: any) {
  const {
    personName,
    cropName,
    chemicalName,
    quantity,
    quantityUnit,
    date,
    purpose,
    totalCost,
  } = body;

  if (
    !personName?.trim() ||
    !cropName?.trim() ||
    !chemicalName?.trim() ||
    quantity === undefined ||
    quantity === null ||
    quantity === "" ||
    !quantityUnit ||
    !date ||
    !purpose?.trim() ||
    totalCost === undefined ||
    totalCost === null ||
    totalCost === ""
  ) {
    return {
      error: "Please fill all required fields",
    };
  }

  const quantityValue = Number(quantity);
  const costValue = Number(totalCost);

  if (!Number.isFinite(quantityValue) || quantityValue <= 0) {
    return {
      error: "Quantity must be greater than zero",
    };
  }

  if (!Number.isFinite(costValue) || costValue < 0) {
    return {
      error: "Please enter a valid total cost",
    };
  }

  return {
    quantityValue,
    costValue,
  };
}

// POST: Add a new spraying record
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validation = validateSprayingData(body);

    if (validation.error) {
      return NextResponse.json(
        { success: false, message: validation.error },
        { status: 400 }
      );
    }

    const {
      personName,
      cropName,
      chemicalName,
      quantityUnit,
      date,
      purpose,
      remarks,
    } = body;

    const { quantityValue, costValue } = validation;

    const belongs = await cropBelongsToPerson(
      cropName,
      personName
    );

    if (!belongs) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This crop is not registered under the entered person's name",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO spraying
      (person_name, crop_name, chemical_name, quantity, quantity_unit,
       spraying_date, purpose, remarks, total_cost)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        personName.trim(),
        cropName.trim(),
        chemicalName.trim(),
        quantityValue,
        quantityUnit,
        date,
        purpose.trim(),
        remarks?.trim() || null,
        costValue,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Spraying record added successfully",
      record: result.rows[0],
    });
  } catch (error) {
    console.error("Spraying POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to add spraying record" },
      { status: 500 }
    );
  }
}

// PUT: Update an existing spraying record
export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const {
      id,
      personName,
      cropName,
      chemicalName,
      quantityUnit,
      date,
      purpose,
      remarks,
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Record ID is required" },
        { status: 400 }
      );
    }

    const validation = validateSprayingData(body);

    if (validation.error) {
      return NextResponse.json(
        { success: false, message: validation.error },
        { status: 400 }
      );
    }

    const { quantityValue, costValue } = validation;

    const belongs = await cropBelongsToPerson(
      cropName,
      personName
    );

    if (!belongs) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This crop is not registered under the entered person's name",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE spraying
       SET person_name = $1,
           crop_name = $2,
           chemical_name = $3,
           quantity = $4,
           quantity_unit = $5,
           spraying_date = $6,
           purpose = $7,
           remarks = $8,
           total_cost = $9
       WHERE id = $10
       RETURNING *`,
      [
        personName.trim(),
        cropName.trim(),
        chemicalName.trim(),
        quantityValue,
        quantityUnit,
        date,
        purpose.trim(),
        remarks?.trim() || null,
        costValue,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Spraying record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Spraying record updated successfully",
      record: result.rows[0],
    });
  } catch (error) {
    console.error("Spraying PUT error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update spraying record" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a spraying record
export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Record ID is required" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      "DELETE FROM spraying WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Spraying record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Spraying record deleted successfully",
    });
  } catch (error) {
    console.error("Spraying DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete spraying record" },
      { status: 500 }
    );
  }
}
