import { authenticate, defineMiddlewares } from "@medusajs/framework/http"
import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import multer from "multer"

const MAX_FILES = 5
const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB per photo

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: MAX_FILES, fileSize: MAX_FILE_BYTES, fields: 30, fieldSize: 20 * 1024 },
})

/** Parses multipart/form-data for the custom-order form and turns upload errors into clean 400s. */
const parseCustomOrderUpload = (
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) => {
  upload.array("images", MAX_FILES)(req as any, res as any, (err: any) => {
    if (!err) return next()
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Each photo must be 5 MB or smaller."
        : err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE"
        ? `You can attach up to ${MAX_FILES} photos.`
        : "The form could not be read. Please try again."
    res.status(400).json({ message })
  })
}

export default defineMiddlewares({
  routes: [
    {
      method: ["POST"],
      matcher: "/store/custom-orders",
      middlewares: [parseCustomOrderUpload],
    },
    // Signed-in customers only: their own saved orders and the order-form ticket.
    {
      method: ["GET"],
      matcher: "/store/custom-orders",
      middlewares: [authenticate("customer", ["session", "bearer"])],
    },
    {
      method: ["GET"],
      matcher: "/store/custom-orders/:id",
      middlewares: [authenticate("customer", ["session", "bearer"])],
    },
    {
      method: ["POST"],
      matcher: "/store/custom-orders/ticket",
      middlewares: [authenticate("customer", ["session", "bearer"])],
    },
  ],
})
