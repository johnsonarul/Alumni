const { sequelize } = require('./server/db');
const { DataTypes } = require('sequelize');

async function check() {
    try {
        const tableInfo = await sequelize.getQueryInterface().describeTable('News');
        console.log(JSON.stringify(tableInfo, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
check();
