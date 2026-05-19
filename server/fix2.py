from pathlib import Path
p = Path("socket/socketHandler.js")
c = p.read_text(encoding="utf-8")
old = """          // Convert receiver_id to integer if it's a string
          const receiverId = parseInt(receiver_id);
          if (isNaN(receiverId)) {
            console.log('❌ Invalid receiver_id:', receiver_id);
            socket.emit('error', { message: 'Invalid receiver ID' });
            return;
          }

          console.log('💾 Saving message to database...');"""
new = """          const receiverId = String(receiver_id);

          const friends = await areFriends(socket.user.id, receiverId);
          if (!friends) {
            socket.emit('error', { message: 'You can only message accepted friends' });
            return;
          }

          console.log('Saving message to database...');"""
if old in c:
    c = c.replace(old, new)
c = c.replace("message: `${userName} went offline`", "message: `${socket.user.name} went offline`")
p.write_text(c, encoding="utf-8")
print("fixed send and disconnect")
