import pool from "../db/db.js";

export const bookCar = async (req, res) => {
  try {
    const { carName, days, rentPerDay } = req.body;
    if (days >= 365 || rentPerDay > 2000 || days<=0 || rentPerDay <=0) {
      return res.status(400).json({
        success: false,
        error: "Invalid Input",
      });
    }
    const query = `insert into bookings(user_id,car_name,days,rent_per_day,status) values ($1,$2,$3,$4,$5) returning id`;
    const result = await pool.query(query, [
      req.user?.id,
      carName,
      days,
      rentPerDay,
      "booked",
    ]);
    return res.status(201).json({
      success: true,
      data: {
        message: "Booking created successfully",
        bookingId: result.rows[0].id,
        totalCost: days * rentPerDay,
      },
    });
  } catch (err) {
    res.status(401).json({
      success: false,
      error: err.message,
    });
  }
};

export const getBookings = async (req, res) => {
  try {
    const user = req.user;
    const { bookingId, summary } = req.query;
    if (summary) {
      const query = `select * from bookings where user_id = ($1)  AND status IN ('booked', 'completed')`;
      const result = await pool.query(query, [user.id]);
      let totalAmount = 0;
      result.rows.forEach((i) => {
        totalAmount += i.days * i.rent_per_day;
      });
      return res.status(200).json({
        success: true,
        data: {
          userId: user.id,
          username: user.username,
          totalBookings: result.rowCount,
          totalAmountSpent: totalAmount,
        },
      });
    }
    if (!bookingId?.trim()) {
      return res.status(400).json({
        success: false,
        error: "bookingId is required",
      });
    }

    const query = `select * from bookings where id = ($1) AND user_id = $2`;
    const result = await pool.query(query, [bookingId,user.id]);
    if (result.rowCount === 0) {
      return res.status(400).json({
        success: false,
        error: "No Bookings available ",
      });
    }
    return res.status(200).json({
      success: true,
      data: {
        id: result.rows[0].id,
        car_name: result.rows[0].car_name,
        days: result.rows[0].days,
        rent_per_day: result.rows[0].rent_per_day,
        status: result.rows[0].status,
        totalCost: result.rows[0].days * result.rows[0].rent_per_day,
      },
    });
  } catch (err) {
    res.status(401).json({
      success: false,
      error: err.message,
    });
  }
};

export const updateBooking = async (req, res) => {
  try {
    const user = req.user;
    const { bookingId } = req.params;
    const body = req.body;

    if (body.status) {
      const query = `update bookings set status=($1) where user_id=($2) and id=($3) returning *`;
      const result = await pool.query(query, [body.status, user.id, bookingId]);
      if (result.rowCount === 0) {
        return res.status(404).json({
          success: false,
          error: "No Bookings available ",
        });
      }
      return res.status(200).json({
        success: true,
        data: {
          message: "Booking updated successfully",
          booking: {
            id: result.rows[0].id,
            car_name: result.rows[0].car_name,
            days: result.rows[0].days,
            rent_per_day: result.rows[0].rent_per_day,
            status: result.rows[0].status,
            totalCost: result.rows[0].days * result.rows[0].rent_per_day,
          },
        },
      });
    }
    const { carName, days, rentPerDay } = body;

    const query = `
        UPDATE bookings
        SET
            car_name = $1,
            days = $2,
            rent_per_day = $3
        WHERE id = $4 AND user_id = $5
        RETURNING *
        `;

    const result = await pool.query(query, [
      carName,
      days,
      rentPerDay,
      bookingId,
      user.id,
    ]);

    if (result.rowCount === 0) {
        return res.status(404).json({
          success: false,
          error: "No Bookings available ",
        });
    }
      return res.status(200).json({
        success: true,
        data: {
          message: "Booking updated successfully",
          booking: {
            id: result.rows[0].id,
            car_name: result.rows[0].car_name,
            days: result.rows[0].days,
            rent_per_day: result.rows[0].rent_per_day,
            status: result.rows[0].status,
            totalCost: result.rows[0].days * result.rows[0].rent_per_day,
          },
        },
      });

  } catch (err) {
    res.status(401).json({
      success: false,
      error: err.message,
    });
  }
};


export const deleteBooking =async(req,res)=>{
    try {
        const user= req.user;
    const {bookingId} = req.params;
    const query = `delete from bookings where id= $1 and user_id= $2`
    const result= await pool.query(query,[bookingId,user.id]);
    if(result.rowCount===0){
        return res.status(404).json({
            success:false,
            "error":"Booking not found"
        })
    }
    return res.status(200).json({
        success: true,
        data: {
        "message":"Booking deleted successfully"
        }
        })
    }  catch (err) {
        res.status(401).json({
          success: false,
          error: err.message,
        });
      }


}