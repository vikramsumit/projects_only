export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    socket.emit("system:ready", {
      message: "DevForge realtime gateway connected.",
    });
  });
};
