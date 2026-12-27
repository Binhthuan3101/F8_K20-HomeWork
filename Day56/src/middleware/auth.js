import { verifyToken } from "../auth/tokens.js";

export async function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;

  // 1. Kiểm tra header có tồn tại và đúng định dạng "Bearer <token>" không
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Missing or invalid authorization header" });
  }

  const accessToken = authorization.split(" ")[1];
  if (!accessToken) {
    return res
      .status(401)
      .json({ message: "The token is invalid or has expired" });
  }

  // 2. Dùng await để giải mã và kiểm tra kết quả trả về
  const payload = await verifyToken(accessToken);
  if (!payload) {
    return res
      .status(401)
      .json({ message: "The token is invalid or has expired" });
  }

  // 3. Gắn thông tin user vào req (id lấy từ payload.sub, role lấy từ payload.role)
  req.user = {
    id: Number(payload.sub),
    role: payload.role,
  };

  // 4. Cho phép request đi tiếp vào route phía sau
  next();
}

export function requireRoles(...role) {
  return (req, res, next) => {
    if (!role.includes(req.user.role)) {
      return res.status(403).send("Unauthorization");
    }
    next();
  };
}
