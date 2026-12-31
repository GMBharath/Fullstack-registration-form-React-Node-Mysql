const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const crypto = require("crypto");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const { error } = require("console");
require("dotenv").config();


const refresh_secret = "ems_refresh_secret_key";
const jwt_secret = "ems_jwt_secret_key";
const KEY = crypto.createHash("SHA256").update("ems_db_secret_key").digest();

const encryptPassword = (text) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", KEY, iv);
  return `${iv.toString("hex")}:${cipher.update(text, "utf8", "hex")}${cipher.final("hex")}`;
};

const decryptPassword = (stored) => {
  const [ivHex, encHex] = String(stored || "").split(":");
  if (!ivHex || !encHex) return null;
  const decipher = crypto.createDecipheriv("aes-256-cbc", KEY, Buffer.from(ivHex, "hex"));
  return `${decipher.update(encHex, "hex", "utf8")}${decipher.final("utf8")}`;
};

const app = express();
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "ems_db",
});

db.getConnection((err, connection) => {
  if (err) {
    console.error("Failed to connect to ems_db:", err.message);
  } else {
    console.log("Successfully connected to ems_db!");
    connection.release();
  }
});
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});


const formatCode = (prefix, value, list, idKey) => {
  const raw = String(value ?? "").trim();
  const pattern = new RegExp(`^${prefix}\\d+$`, "i");
  if (pattern.test(raw)) return raw.toUpperCase();

  const index = list.findIndex((row) => String(row[idKey]) === raw);
  if (index !== -1) return `${prefix}${index + 1}`;

  return `${prefix}${raw}`;
};

app.get("/api/gender", (req, res) => {
  db.query("SELECT gender_id, gender_desc FROM gender", (err, results) => {
    if (err) {
      console.error("Error fetching gender:", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

app.get("/api/skill", (req, res) => {
  db.query("SELECT skill_id, skill_desc FROM skill", (err, results) => {
    if (err) {
      console.error("Error fetching skill:", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

app.get("/api/hobby", (req, res) => {
  db.query("SELECT hobby_id, hobby_desc FROM hobby", (err, results) => {
    if (err) {
      console.error("Error fetching hobby:", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

app.post("/api/register", async (req, res) => {
  try {
    const {
      id,
      firstName,
      lastName,
      dob,
      gender,
      email,
      number,
      skill,
      hobby,
      address,
      password,
    } = req.body || {};

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 10 ||
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^a-zA-Z0-9]/.test(password)
    ) {
      return res.status(400).json({
        error:
          "Password must be 8-10 characters and include lowercase, uppercase, number, and special character",
      });
    }

    const pool = db.promise();

    const [userRows] = await pool.query("SELECT id FROM users");
    const [skillRows] = await pool.query("SELECT skill_id FROM skill ORDER BY skill_id");
    const [hobbyRows] = await pool.query("SELECT hobby_id FROM hobby ORDER BY hobby_id");

    const usedIds = new Set(userRows.map((row) => String(row.id).toUpperCase()));
    const idPool = "123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const userId = id
      ? String(id).slice(0, 1)
      : idPool.find((ch) => !usedIds.has(ch));

    if (!userId) {
      return res.status(400).json({ error: "No single-character user IDs left" });
    }

    const skillCode = formatCode("S", skill, skillRows, "skill_id");
    const hobbyList = Array.isArray(hobby)
      ? hobby
      : String(hobby || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
    const hobbyCode = hobbyList
      .map((item) => formatCode("H", item, hobbyRows, "hobby_id"))
      .join(", ");

    const sql = `
      INSERT INTO users (id, first_name, last_name, dob, gender, email, phone_number, skill, hobby, address, password)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      userId,
      firstName,
      lastName,
      dob,
      String(gender).slice(0, 1),
      email,
      number,
      skillCode,
      hobbyCode,
      address,
      encryptPassword(password),
    ];

    await pool.query(sql, values);
   

try {
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: String(email).trim(),
    bcc: process.env.GMAIL_USER, 
    subject: "Welcome to EMS",
    text: `Hi ${firstName}, your employee account has been registered successfully.`,
  });
} catch (mailErr) {
  console.error("Email send failed:", mailErr.message);
}



    res.status(201).json({
      message: "User registered successfully!",
      id: userId,
      skill: skillCode,
      hobby: hobbyCode,
    });
  } catch (err) {
    console.error("Error saving to ems_db.users:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const [rows] = await db
      .promise()
      .query(
        "SELECT id, first_name, last_name, email, password ,role FROM users WHERE email = ? LIMIT 1",
        [String(email).trim()]
      );

    if (!rows.length || decryptPassword(rows[0].password) !== String(password)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: rows[0].id, email: rows[0].email , role: rows[0].role},
      jwt_secret,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { id: rows[0].id },
      refresh_secret,
      { expiresIn: "1d" }
    );

    await db
      .promise()
      .query("UPDATE users SET refresh_token = ? WHERE id = ?", [
        refreshToken,
        rows[0].id,
      ]);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: rows[0].id,
        firstName: rows[0].first_name,
        lastName: rows[0].last_name,
        email: rows[0].email,
         role: rows[0].role,
      },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    req.user = jwt.verify(token, jwt_secret);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

app.get("/api/me", verifyToken, async (req, res) => {
  try {
    const [rows] = await db
      .promise()
      .query(
        "SELECT id, first_name, last_name, email , role FROM users WHERE id = ? LIMIT 1",
        [req.user.id]
      );

    if (!rows.length) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      user: {
        id: rows[0].id,
        firstName: rows[0].first_name,
        lastName: rows[0].last_name,
        email: rows[0].email,
        role: rows[0].role,
      },
    });
  } catch (err) {
    console.error("Error fetching profile:", err.message);
    res.status(500).json({ error: err.message });
  }
});
app.delete("/api/users/:id",verifyToken,async(req,res)=>{
  
  try{
    const [result] =await db
                  .promise()
                  .query("DELETE FROM users WHERE id=?",[req.params.id]);

                  if(result.affectedRows===0){
                    return res.status(404).json({error : "User NOt Found"});
                  }
                  res.json({message : "User deleted"});
  }catch(err){
          return res.status(500).json({error : err.message});
  }
});
app.post("/api/refresh", async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ error: "No refresh token" });
  }

  try {
    const decoded = jwt.verify(refreshToken, refresh_secret);

    const [rows] = await db
      .promise()
      .query(
        "SELECT id, email ,role FROM users WHERE id = ? AND refresh_token = ? LIMIT 1",
        [decoded.id, refreshToken]
      );

    if (!rows.length) {
      return res.status(401).json({ error: "Refresh token cancelled" });
    }

    const token = jwt.sign(
      { id: rows[0].id, email: rows[0].email , role: rows[0].role},
      jwt_secret,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired refresh token" });
  }
});

app.post("/api/logout", async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await db
        .promise()
        .query(
          "UPDATE users SET refresh_token = NULL WHERE refresh_token = ?",
          [refreshToken]
        );
    }

    res.clearCookie("refreshToken", { httpOnly: true, sameSite: "lax" });
    res.json({ message: "Logged out" });
  } catch (err) {
    console.error("Logout error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/users", verifyToken, async (req, res) => {
  
  try {
    
    const pool = db.promise();
    const [rows] = await pool.query(
  "SELECT id, first_name, last_name, DATE_FORMAT(dob, '%Y-%m-%d') AS dob, gender, email, phone_number, skill, hobby, address, role FROM users ORDER BY id"
);

    const [skillRows] = await pool.query(
      "SELECT skill_id, skill_desc FROM skill ORDER BY skill_id"
    );
    const [hobbyRows] = await pool.query(
      "SELECT hobby_id, hobby_desc FROM hobby ORDER BY hobby_id"
    );

    const skillMap = {};
    skillRows.forEach((row, index) => {
      skillMap[formatCode("S", row.skill_id, skillRows, "skill_id")] = row.skill_desc;
      skillMap[`S${index + 1}`] = row.skill_desc;
      skillMap[String(row.skill_id)] = row.skill_desc;
    });

    const hobbyMap = {};
    hobbyRows.forEach((row, index) => {
      hobbyMap[formatCode("H", row.hobby_id, hobbyRows, "hobby_id")] = row.hobby_desc;
      hobbyMap[`H${index + 1}`] = row.hobby_desc;
      hobbyMap[String(row.hobby_id)] = row.hobby_desc;
    });

    const formattedRows = rows.map((user) => {
      const skillKey = String(user.skill || "").trim().toUpperCase();
      const hobbyNames = String(user.hobby || "")
        .split(",")
        .map((item) => item.trim().toUpperCase())
        .filter(Boolean)
        .map((code) => hobbyMap[code] || code)
        .join(", ");

      return {
        ...user,
        skill: skillMap[skillKey] || user.skill,
        hobby: hobbyNames,
      };
    });

    res.json(formattedRows);
  } catch (err) {
    console.error("Error fetching users:", err.message);
    res.status(500).json({ error: err.message });
  }
});
app.put("/api/users/:id", verifyToken, async (req, res) => {
 

  try {
    const {
      first_name,
      last_name,
      dob,
      gender,
      email,
      phone_number,
      skill,
      hobby,
      address,
    } = req.body || {};

    const pool = db.promise();
    const [skillRows] = await pool.query(
      "SELECT skill_id, skill_desc FROM skill ORDER BY skill_id"
    );
    const [hobbyRows] = await pool.query(
      "SELECT hobby_id, hobby_desc FROM hobby ORDER BY hobby_id"
    );

    const rawSkill = String(skill || "").trim();
    const matchedSkill = skillRows.find(
      (r) => r.skill_desc.toLowerCase() === rawSkill.toLowerCase()
    );
    const skillCode = matchedSkill
      ? formatCode("S", matchedSkill.skill_id, skillRows, "skill_id")
      : formatCode("S", rawSkill, skillRows, "skill_id");

    const hobbyParts = String(hobby || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const hobbyCode = hobbyParts
      .map((part) => {
        const matched = hobbyRows.find(
          (r) => r.hobby_desc.toLowerCase() === part.toLowerCase()
        );
        return matched
          ? formatCode("H", matched.hobby_id, hobbyRows, "hobby_id")
          : formatCode("H", part, hobbyRows, "hobby_id");
      })
      .join(", ");

    const genderCode = String(gender || "").trim().slice(0, 1).toUpperCase();

    const [result] = await pool.query(
      `UPDATE users
       SET first_name = ?, last_name = ?, dob = ?, gender = ?, email = ?, phone_number = ?, skill = ?, hobby = ?, address = ?
       WHERE id = ?`,
      [
        first_name,
        last_name,
        dob || null,
        genderCode,
        email,
        phone_number,
        skillCode,
        hobbyCode,
        address,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "User updated",
      user: {
        id: Number(req.params.id),
        first_name,
        last_name,
        dob: dob || "",
        gender: genderCode,
        email,
        phone_number,
        skill: matchedSkill ? matchedSkill.skill_desc : rawSkill,
        hobby: hobbyParts.join(", "),
        address,
      },
    });
  } catch (err) {
    console.error("Error updating user:", err.message);
    res.status(500).json({ error: err.message });
  }
});


app.listen(5000, () => {
  console.log("Backend server running on http://localhost:5000");
});
