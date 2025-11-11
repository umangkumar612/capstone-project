let ioRef = null;

export function initSocket(io) {
  ioRef = io;
  io.on('connection', socket => {
    socket.on('joinRoom', (roomId) => {
      if (roomId) socket.join(roomId);
    });
  });
}

export function emitToUser(userId, event, payload) {
  if (!ioRef) return;
  ioRef.to(String(userId)).emit(event, payload);
}
