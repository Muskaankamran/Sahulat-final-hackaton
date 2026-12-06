const Counter = require('../models/Counter');

const generateTrackingNumber = async () => {
  const year = new Date().getFullYear();
  const counterId = `booking_${year}`;

  const counter = await Counter.findByIdAndUpdate(
    counterId,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const paddedSeq = String(counter.seq).padStart(4, '0');
  return `SH-${year}-${paddedSeq}`;
};

module.exports = { generateTrackingNumber };
