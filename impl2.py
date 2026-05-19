from pathlib import Path
p = Path("client/src/contexts/ChatContext.jsx")
c = p.read_text(encoding="utf-8")
broken = """    const handleIncomingMessage = (message) => {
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
    });"""
fixed = """    const handleIncomingMessage = (message) => {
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
c = c.replace(broken, fixed)
# cleanup section - add off for msg-receive
c = c.replace("socket.off('receive_message');", "socket.off('receive_message');\n      socket.off('msg-receive');")
p.write_text(c, encoding="utf-8")
print("fixed context")
