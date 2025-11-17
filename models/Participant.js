const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Participant = sequelize.define("Participant", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  }
});

module.exports = Participant;
