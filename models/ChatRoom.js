const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const ChatRoom = sequelize.define("ChatRoom", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  isGroup: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

module.exports = ChatRoom;
