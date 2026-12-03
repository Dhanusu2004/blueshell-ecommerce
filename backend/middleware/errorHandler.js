const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'CastError') status = 400;
  if (err.code === 11000) status = 400;
  if (err.name === 'MulterError') status = 400;

  console.error(err.stack || err.message || err);

  const message = err.message || 'Server Error';
  if (process.env.NODE_ENV === 'production') {
    return res.status(status).json({ success: false, message: status === 500 ? 'Server Error' : message });
  }
  res.status(status).json({ success: false, message });
};

module.exports = errorHandler;
