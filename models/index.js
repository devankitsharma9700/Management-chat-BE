const User = require("./User");
const ChatRoom = require("./ChatRoom");
const Participant = require("./Participant");
const Message = require("./Message");

// ChatRoom → Messages
ChatRoom.hasMany(Message, { foreignKey: "ChatRoomId" });
Message.belongsTo(ChatRoom, { foreignKey: "ChatRoomId" });

// ChatRoom → Users (via Participant)
ChatRoom.belongsToMany(User, { through: Participant, foreignKey: "ChatRoomId" });
User.belongsToMany(ChatRoom, { through: Participant, foreignKey: "UserId" });

// DO NOT duplicate the 'sender' alias here
// Already defined in Message.js

module.exports = { User, ChatRoom, Participant, Message };
