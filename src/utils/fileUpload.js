const supabase = require("../config/supabase");

const uploadFile = async (file, path) => {
  const { data, error } = await supabase.storage
    .from("uploads")
    .upload(path, file);

  if (error) throw error;

  return data.path;
};

module.exports = { uploadFile };