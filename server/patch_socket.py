import re
from pathlib import Path
p = Path("socket/socketHandler.js")
c = p.read_text(encoding="utf-8")
header = """const ensureOnlineMap = () => {
  if (!global.onlineUsers) global.onlineUsers = new Map();
  return global.onlineUsers;
};
const setOnlineUser = (userId, data) => ensureOnlineMap().set(String(userId), data);
const getOnlineUser = (userId) => ensureOnlineMap().get(String(userId));
const removeOnlineUser = (userId) => ensureOnlineMap().delete(String(userId));
const getOnlineUsersValues = () => Array.from(ensureOnlineMap().values());
const getOnlineUsersKeys = () => Array.from(ensureOnlineMap().keys());
const areFriends = async (userId1, userId2) => {
  const result = await db.query(
    `SELECT id FROM friendships WHERE status = 'accepted'
       AND ((requester_id = $1 AND receiver_id = $2) OR (requester_id = $2 AND receiver_id = $1))`,
    [userId1, userId2]
  );
  return result.rowCount > 0;
};
let onlineUsers = {};
"""
c = re.sub(r"// Global online users object\nlet onlineUsers = \{\};", header, c, count=1)
c = c.replace("onlineUsers[socket.user.id] = {", "setOnlineUser(socket.user.id, {", 1)
c = c.replace("socketId: socket.id\n      };", "socketId: socket.id\n      });\n      onlineUsers[socket.user.id] = getOnlineUser(socket.user.id);", 1)
ins = """      socket.on('add-user', (userId) => {
        const id = userId || socket.user.id;
        setOnlineUser(id, { id, name: socket.user.name, socketId: socket.id });
        onlineUsers[id] = getOnlineUser(id);
        this.broadcastOnlineUsers();
      });

"""
c = c.replace("this.broadcastOnlineUsers();\n\n      // Handle joining chat", "this.broadcastOnlineUsers();\n\n" + ins + "      // Handle joining chat", 1)
pat = r"// Convert receiver_id[\s\S]*?console\.log\('\uD83D\uDCBE Saving message to database\.\.\.'\);"
repl = """const receiverId = String(receiver_id);
          const friends = await areFriends(socket.user.id, receiverId);
          if (!friends) {
            socket.emit('error', { message: 'You can only message accepted friends' });
            return;
          }
          console.log('\uD83D\uDCBE Saving message to database...');"""
c2, n = re.subn(pat, repl, c, count=1)
if n: c = c2
c = c.replace("[socket.user.id, receiverIdInt, message.trim()]", "[socket.user.id, receiverId, message.trim()]")
c = c.replace("const receiver = onlineUsers[receiverIdInt];", "const receiver = getOnlineUser(receiverId);")
c = c.replace("receiverIdInt", "receiverId")
c = c.replace("this.io.to(receiver.socketId).emit('receive_message', messageData);", "this.io.to(receiver.socketId).emit('receive_message', messageData);\n            this.io.to(receiver.socketId).emit('msg-receive', messageData);")
c = c.replace("socket.emit('receive_message', messageData);", "socket.emit('receive_message', messageData);\n          socket.emit('msg-receive', messageData);", 1)
c = c.replace("onlineUsers[parseInt(receiver_id)]", "getOnlineUser(receiver_id)")
c = c.replace("onlineUsers[parseInt(senderId)]", "getOnlineUser(senderId)")
c = c.replace("onlineUsers[parseInt(sender_id)]", "getOnlineUser(sender_id)")
disc = r"const userEntry = Object\.entries\(onlineUsers\)\.find\([\s\S]*?this\.io\.emit\('online_users', Object\.values\(onlineUsers\)\);\n        \}"
disc_repl = """removeOnlineUser(socket.user.id);
        delete onlineUsers[socket.user.id];
        socket.broadcast.emit('user_offline', {
          message: `${userName} went offline`,
          onlineUsers: getOnlineUsersValues()
        });
        this.io.emit('online_users', getOnlineUsersValues());
        this.io.emit('getOnlineUsers', getOnlineUsersKeys());"""
c2, n = re.subn(disc, disc_repl, c, count=1)
if n: c = c2
c = c.replace("const userEntry = Object.entries(onlineUsers).find", "if (false && Object.entries(onlineUsers).find")
old_b = "  broadcastOnlineUsers() {\n    console.log('Broadcasting online users:', Object.values(onlineUsers).map(u => u.name));\n    this.io.emit('online_users', Object.values(onlineUsers)); // Send full user objects\n  }"
new_b = """  broadcastOnlineUsers() {
    onlineUsers = {};
    ensureOnlineMap().forEach((v, k) => { onlineUsers[k] = v; });
    const values = getOnlineUsersValues();
    console.log('Broadcasting online users:', values.map(u => u.name));
    this.io.emit('online_users', values);
    this.io.emit('getOnlineUsers', getOnlineUsersKeys());
  }"""
c = c.replace(old_b, new_b)
p.write_text(c, encoding="utf-8")
print("socket patched", n)
