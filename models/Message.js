const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const ChatRoom = require("./ChatRoom");

const Message = sequelize.define("Message", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  senderId: {
    type: DataTypes.UUID,
    allowNull: false
  }
});

// Correct associations (ONLY ONE per alias)
Message.belongsTo(User, { foreignKey: "senderId", as: "sender" });
Message.belongsTo(ChatRoom, { foreignKey: "ChatRoomId" });

module.exports = Message;
