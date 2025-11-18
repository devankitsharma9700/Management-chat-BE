const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Participant = sequelize.define("Participant", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  ChatRoomId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  UserId: {
    type: DataTypes.UUID,
    allowNull: false
  }
});

module.exports = Participant;
