const sequelize = require("../config/db");

// Import models (no function calls)
const User = require("./user");
const ChatRoom = require("./ChatRoom");
const Participant = require("./Participant");
const Message = require("./Message");

// =====================
// DEFINE ASSOCIATIONS
// =====================

// ChatRoom → Participants
ChatRoom.hasMany(Participant, { foreignKey: "ChatRoomId" });
Participant.belongsTo(ChatRoom, { foreignKey: "ChatRoomId" });

// User → Participants
User.hasMany(Participant, { foreignKey: "UserId" });
Participant.belongsTo(User, { foreignKey: "UserId" });

// ChatRoom ↔ Users (many-to-many)
ChatRoom.belongsToMany(User, { through: Participant, foreignKey: "ChatRoomId" });
User.belongsToMany(ChatRoom, { through: Participant, foreignKey: "UserId" });

// Message → ChatRoom
Message.belongsTo(ChatRoom, { foreignKey: "ChatRoomId" });
ChatRoom.hasMany(Message, { foreignKey: "ChatRoomId" });

// Message → User (sender)
Message.belongsTo(User, { foreignKey: "senderId", as: "sender" });
User.hasMany(Message, { foreignKey: "senderId" });

module.exports = {
  sequelize,
  User,
  ChatRoom,
  Participant,
  Message,
};
