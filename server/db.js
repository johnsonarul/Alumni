const { Sequelize } = require("sequelize");
const mysql = require('mysql2/promise');
require("dotenv").config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: "mysql",
        logging: false,
    }
);

const connectDB = async () => {
    try {
        console.log("⏳ Connecting to Database at " + process.env.DB_HOST + "...");
        // Create DB if not exists
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
        await connection.end();
        console.log("✅ Database verified/created");

        // Authenticate Sequelize
        await sequelize.authenticate();
        console.log("✅ Sequelize Connected");
    } catch (error) {
        console.error("❌ Database connection error:", error);
        process.exit(1);
    }
};

module.exports = { sequelize, connectDB };
