const db = require("../db");
//Create Event
exports.createEvent = (req, res) => {
    const { name, total_seats, event_date } = req.body;
    if (!name || total_seats <= 0)
    {
        return res.json({ error: "Invalid event data" });
    }
    if (new Date(event_date) <= new Date())
    {
        return res.json({ error: "Event date must be in future" });
    }
    const sql = `
        INSERT INTO Events (name, total_seats, available_seats, event_date)
        VALUES (?, ?, ?, ?)
    `;
    db.run(sql, [name, total_seats, total_seats, event_date], function (err)
    {
        if (err)
        {
            if (err.code === "SQLITE_CONSTRAINT")
            {
                return res.json({ error: "Event name must be unique" });
            }
            return res.json({ error: err.message });
        }
        res.json({ message: "Event created", id: this.lastID });
    });
};

//Get Events
exports.getEvents = (req, res) => {
    let sql = `
        SELECT 
            *,
            (total_seats - available_seats) AS total_registrations
        FROM Events`;
    const conditions = [];
    if (req.query.upcoming === "true")
    {
        conditions.push("event_date >= DATE('now')");
    }
    if (conditions.length > 0)
    {
        sql += " WHERE " + conditions.join(" AND ");
    }
    sql += " ORDER BY event_date ASC";
    db.all(sql, [], (err, rows) => {
        if (err) return res.json({ error: err.message });
        res.json(rows);
    });
};