const socketIO = require('socket.io');
const Message = require('../models/Message');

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
            if (!userId) return;
            socket.join(userId);
            console.log(`Socket ${socket.id} đã tham gia phòng: ${userId}`);
        });

        // Xử lý gửi tin nhắn
        socket.on('sendMessage', async (data) => {
            const { senderId, receiverId, content } = data;
            
            try {
                console.log(`Nhận sendMessage từ ${senderId} tới ${receiverId}: ${content}`);
                
                // Lưu vào database
                const newMessage = await Message.create({
                    senderId,
                    receiverId,
                    content
                });

                // Gửi tới người nhận (phòng receiverId)
                io.to(receiverId).emit('receiveMessage', newMessage);
                
                // Gửi lại cho người gửi (phòng senderId hoặc chính socket này)
                socket.emit('messageSent', newMessage);

                console.log(`Tin nhắn [${newMessage._id}] từ ${senderId} tới ${receiverId} lưu thành công.`);
            } catch (error) {
                console.error('Lỗi khi lưu tin nhắn socket:', error);
            }
        });

        socket.on('disconnect', () => {
            console.log('Người dùng ngắt kết nối');
        });
    });

    return io;
};

module.exports = initSocket;
