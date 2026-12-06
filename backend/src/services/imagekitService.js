const { getImageKit } = require('../config/imagekit');

const uploadToImageKit = async ({ buffer, fileName, folder = '/sahulat' }) => {
  const ik = getImageKit();
  const response = await ik.upload({
    file: buffer,
    fileName,
    folder,
    useUniqueFileName: true,
  });
  return {
    url: response.url,
    fileId: response.fileId,
    name: response.name,
  };
};

const deleteFromImageKit = async (fileId) => {
  if (!fileId) return;
  try {
    const ik = getImageKit();
    await ik.deleteFile(fileId);
  } catch (err) {
    console.error('ImageKit delete warning:', err.message);
  }
};

const getAuthParams = () => {
  const ik = getImageKit();
  return ik.getAuthenticationParameters();
};

module.exports = { uploadToImageKit, deleteFromImageKit, getAuthParams };
