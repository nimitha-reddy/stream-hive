import {Router} from "express";

import {upload} from '../middlewares/multer.middleware.js'
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { deleteVideo, getVideoById, publishAVideo, togglePublishStatus, updateVideo } from "../controllers/video.controller.js";

const router=Router();
router.use(verifyJWT);
router.route("/publishAVideo").post(publishAVideo)
router.route("/getVideoById").get(getVideoById)
router.route("/updateVideo").patch(updateVideo)
router.route("/deleteVideo").post(deleteVideo)
router.route("/togglePublishStatus").post(togglePublishStatus)

export default router;