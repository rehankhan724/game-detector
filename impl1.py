from pathlib import Path

# ChatContext patch
p = Path("client/src/contexts/ChatContext.jsx")
c = p.read_text(encoding="utf-8")
if "add-user" not in c:
    c = c.replace(
      "socket.emit('join', {\n        userId: user.id,\n        name: user.name\n      });",
      "socket.emit('add-user', user.id);\n      socket.emit('join', {\n        userId: user.id,\n        name: user.name\n      });"
    )
if "msg-receive" not in c:
    c = c.replace(
      "socket.on('receive_message', (message) => {",
      "const handleIncomingMessage = (message) => {"
    )
    c = c.replace(
      """    socket.on('receive_message', (message) => {
      const otherUserId =
        message.sender_id === user.id
          ? message.receiver_id
          : message.sender_id;

      dispatch({
        type: CHAT_ACTIONS.ADD_MESSAGE,
        payload: { message, userId: otherUserId }
      });

      // Show notification if this is an incoming message and we're not actively looking at this chat
      if (message.sender_id !== user.id && state.currentChat?.id !== message.sender_id) {
        showNotification(message);
      }
    });""",
      """    const handleIncomingMessage = (message) => {
      const otherUserId =
        message.sender_id === user.id
          ? message.receiver_id
          : message.sender_id;

      dispatch({
        type: CHAT_ACTIONS.ADD_MESSAGE,
        payload: { message, userId: otherUserId }
      });

      if (message.sender_id !== user.id && state.currentChat?.id !== message.sender_id) {
        showNotification(message);
      }
    };

    socket.on('receive_message', handleIncomingMessage);
    socket.on('msg-receive', handleIncomingMessage);"""
    )
    # if first replace already changed it, do simpler add
p.write_text(c, encoding="utf-8")
print("chatcontext")
