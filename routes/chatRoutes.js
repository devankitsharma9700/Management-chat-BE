const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { ChatRoom, Message, Participant, User } = require("../models");

// Create 1-to-1 chat room
router.post("/room", async (req, res) => {
  try {
   const { partnerId } = req.body;

    const existingRoom = await Participant.findOne({
      where: { UserId: req?.user?.id },
      include: {
        model: ChatRoom,
        include: {
          model: User,
          where: { id: partnerId }
        }
      }
    });
// console.log("cehck this is here----------------",existingRoom)
    if (existingRoom) {
      return res.json({ roomId: existingRoom.ChatRoom.id });
    }

    // Create new room
    const room = await ChatRoom.create({ isGroup: false });
    await Participant.bulkCreate([
      { ChatRoomId: room.id, UserId: req?.user?.id },
      { ChatRoomId: room.id, UserId: partnerId }
    ]);
    res.json({ roomId: room.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send message
router.post("/message", auth, async (req, res) => {
  try {
    const { roomId, content } = req.body;
    console.log("check user id",req.user.id)
    const message = await Message.create({
      ChatRoomId: roomId,
      senderId: req.user.id,
      content
    });

    res.json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get messages in a room
router.get("/messages/:roomId", auth, async (req, res) => {
  try {
    const messages = await Message.findAll({
      where: { ChatRoomId: req.params.roomId },
      include: [{ model: User, as: "sender", attributes: ["id", "username"] }],
      order: [["createdAt", "ASC"]]
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
