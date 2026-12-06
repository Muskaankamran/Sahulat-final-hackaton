const Notification = require('../models/Notification');

const createNotification = async ({
  recipient,
  type = 'SYSTEM',
  title,
  message,
  link = '',
  metadata = {},
}) => {
  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,
    link,
    metadata,
  });

  return notification;
};

module.exports = { createNotification };
