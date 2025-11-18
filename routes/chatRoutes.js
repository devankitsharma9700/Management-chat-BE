const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { ChatRoom, Message, Participant, User } = require("../models");

// Create 1-to-1 chat room
router.post("/room", auth, async (req, res) => {
  try {
    const { partnerId } = req?.body;

    if (!partnerId) {
      return res.status(400).json({ error: "partnerId is required" });
    }

    // Check if room already exists
    const existingRoom = await Participant.findOne({
  where: { UserId: req.user.id },
  include: {
    model: ChatRoom,
    include: {
      model: User,
      where: { id: partnerId }
    }
  }
});

    if (existingRoom) {
      return res.json({ roomId: existingRoom.ChatRoom?.id,roomName: existingRoom.ChatRoom.name });
    }
    const user1 = await User.findByPk(req?.user?.id);
    const user2 = await User.findByPk(partnerId);
    // Create new room
    const room = await ChatRoom.create({
      name: `${user1.username} & ${user2.username}`,
      isGroup: false
    });
    await Participant.bulkCreate([
      { ChatRoomId: room.id, UserId: req?.user?.id },
      { ChatRoomId: room.id, UserId: partnerId }
    ]);

  res.json({
      roomId: room.id,
      roomName: room.name
    });

    }catch (err) {
    console.error("Error creating room:", err);
    res.status(500).json({ error: err.message });
  }
});

// Send message
router.post("/message", auth, async (req, res) => {
  try {
    const { roomId, content } = req.body;

    if (!roomId || !content) {
      return res.status(400).json({ error: "roomId & content are required" });
    }

    const message = await Message.create({
      ChatRoomId: roomId,
      senderId: req.user.id,
      content
    });

    res.json(message);
  } catch (err) {
    console.error("Error sending message:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get messages in a room
router.get("/messages/:roomId", auth, async (req, res) => {
  try {
    const { roomId } = req.params;

    const messages = await Message.findAll({
      where: { ChatRoomId: roomId },
      include: [{ model: User, as: "sender", attributes: ["id", "username"] }],
      order: [["createdAt", "ASC"]]
    });

    res.json(messages);
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/room/:roomId", auth, async (req, res) => {
  try {
    const room = await ChatRoom.findByPk(req.params.roomId);
    res.json(room);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
