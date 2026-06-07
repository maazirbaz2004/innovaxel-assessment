const db = require("../db");
//register user for event
exports.register = (req, res) => {
    const { user_name, event_id } = req.body;
    db.serialize(() => {
        db.run("BEGIN IMMEDIATE TRANSACTION");
        // 1. Atomic seat reduction
        db.run(
            `UPDATE Events
             SET available_seats = available_seats - 1
             WHERE id = ? AND available_seats > 0`,
            [event_id],
            function (err)
            {
                if (err || this.changes === 0) {
                    db.run("ROLLBACK");
                    return res.json({ error: "Event full or not found" });
                }

                // 2. Insert registration
                db.run(
                    `INSERT INTO Registrations 
                    (user_name, event_id, registered_at, status)
                    VALUES (?, ?, CURRENT_TIMESTAMP, 'ACTIVE')`,
                    [user_name, event_id],
                    function (err2)
                    {
                        if (err2) {
                            db.run("ROLLBACK");

                            if (err2.code === "SQLITE_CONSTRAINT") {
                                return res.json({ error: "User already registered" });
                            }

                            return res.json({ error: err2.message });
                        }

                        db.run("COMMIT");
                        res.json({ message: "Registered successfully" });
                    }
                );
            }
        );
    });
};
//Cancel registration
exports.cancel = (req, res) => {
    const { user_name, event_id } = req.body;
    db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        db.run(
            `UPDATE Registrations
             SET status = 'CANCELLED'
             WHERE user_name = ? 
             AND event_id = ? 
             AND status = 'ACTIVE'`,
            [user_name, event_id],
            function (err)
            {
                if (err || this.changes === 0)
                {
                    db.run("ROLLBACK");
                    return res.json({ error: "Active registration not found" });
                }
                db.run(
                    `UPDATE Events
                     SET available_seats = available_seats + 1
                     WHERE id = ?`,
                    [event_id],
                    function (err2)
                    {
                        if (err2)
                        {
                            db.run("ROLLBACK");
                            return res.json({ error: err2.message });
                        }
                        db.run("COMMIT");
                        res.json({ message: "Cancelled successfully" });
                    }
                );
            }
        );
    });
};