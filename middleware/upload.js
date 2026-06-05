const multer = require("multer");
const path = require("path");

const createStorage = (folder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(__dirname, `../uploads/${folder}`));
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${folder}_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`);
    },
  });

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|pdf/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else cb(new Error("Only .jpg, .jpeg, .png, .pdf files allowed"), false);
};

exports.uploadPhoto = multer({
  storage: createStorage("photos"),
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 },
  fileFilter,
}).single("photo");

exports.uploadMarksheet = multer({
  storage: createStorage("marksheets"),
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 },
  fileFilter,
}).fields([
  { name: "tenthMarksheet", maxCount: 1 },
  { name: "twelfthMarksheet", maxCount: 1 },
]);

exports.uploadAdmissionDocs = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const folderMap = {
        photo: "photos",
        tenthMarksheet: "marksheets",
        twelfthMarksheet: "marksheets",
        idProof: "idproofs",
      };
      const folder = folderMap[file.fieldname] || "photos";
      cb(null, path.join(__dirname, `../uploads/${folder}`));
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${file.fieldname}_${Date.now()}${ext}`);
    },
  }),
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 },
  fileFilter,
}).fields([
  { name: "photo", maxCount: 1 },
  { name: "tenthMarksheet", maxCount: 1 },
  { name: "twelfthMarksheet", maxCount: 1 },
  { name: "idProof", maxCount: 1 },
]);
