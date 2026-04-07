const socketIO = require('socket.io');

const initSocket = (server) => {
    const io = socketIO(server, {
        cors: {
            origin: '*', // Trong thực tế nên giới hạn domain
        },
    });

    console.log('Socket.io đã sẵn sàng');

    io.on('connection', (socket) => {
        console.log('Người dùng mới kết nối:', socket.id);

        // Tham gia phòng chat dựa trên User ID
        socket.on('join', (userId) => {
            socket.join(userId);
            console.log(`User ${userId} đã tham gia phòng`);
        });

        // Xử lý gửi tin nhắn
        socket.on('sendMessage', (data) => {
            const { senderId, receiverId, content } = data;
            
            // Gửi tới người nhận
            io.to(receiverId).emit('receiveMessage', {
                senderId,
                content,
                createdAt: new Date()
            });
            
            console.log(`Tin nhắn từ ${senderId} tới ${receiverId}: ${content}`);
        });

        socket.on('disconnect', () => {
            console.log('Người dùng ngắt kết nối');
        });
    });

    return io;
};

module.exports = initSocket;
