from pathlib import Path
# Chat.jsx
p = Path("client/src/components/chat/Chat.jsx")
c = p.read_text(encoding="utf-8")
if "UserSearch" not in c:
    c = c.replace("import UserList from './UserList';", "import UserList from './UserList';\nimport UserSearch from './UserSearch';")
    c = c.replace("<div className=\"chat-sidebar\">\n          <UserList />", "<div className=\"chat-sidebar flex flex-col\">\n          <UserSearch />\n          <UserList />")
p.write_text(c, encoding="utf-8")

# ChatWindow msg-receive
p = Path("client/src/components/chat/ChatWindow.jsx")
c = p.read_text(encoding="utf-8")
if "msg-receive" not in c:
    c = c.replace("socket.on('receive_message', handleReceiveMessage);", "socket.on('receive_message', handleReceiveMessage);\n    socket.on('msg-receive', handleReceiveMessage);")
    c = c.replace("socket.off('receive_message', handleReceiveMessage);", "socket.off('receive_message', handleReceiveMessage);\n      socket.off('msg-receive', handleReceiveMessage);")
p.write_text(c, encoding="utf-8")
print("chat updated")
