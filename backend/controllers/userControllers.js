const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { executeQuery } = require("../models");

class UserController {
  // 회원가입
  async register(req, res) {
    try {
      const { username, email, password } = req.body;

      // 필수 필드 검증
      if (!username || !email || !password) {
        return res.status(400).json({
          success: false,
          message: "모든 필드를 입력해주세요.",
        });
      }

      // 아이디 중복 확인
      const existingUser = await executeQuery(
        "SELECT * FROM users WHERE username = ? OR email = ?",
        [username, email]
      );

      if (existingUser.length > 0) {
        return res.status(400).json({
          success: false,
          message: "이미 사용 중인 아이디 또는 이메일입니다.",
        });
      }

      // 비밀번호 해시화
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // 사용자 생성
      const userResult = await executeQuery(
        "INSERT INTO users (username, email) VALUES (?, ?)",
        [username, email]
      );

      const userId = userResult.insertId;

      // 인증 정보 저장
      await executeQuery(
        "INSERT INTO user_auth (user_id, provider, password_hash) VALUES (?, ?, ?)",
        [userId, "local", hashedPassword]
      );

      // 프로필 정보 생성
      await executeQuery(
        "INSERT INTO user_profiles (user_id, display_name) VALUES (?, ?)",
        [userId, username]
      );

      res.status(201).json({
        success: true,
        message: "회원가입이 완료되었습니다.",
        data: { user_id: userId, username, email },
      });
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({
        success: false,
        message: "회원가입 중 오류가 발생했습니다.",
      });
    }
  }

  // 로그인
  async login(req, res) {
    try {
      const { username, password } = req.body;

      // 필수 필드 검증
      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: "아이디와 비밀번호를 입력해주세요.",
        });
      }

      // 사용자 정보 조회
      const users = await executeQuery(
        `SELECT u.*, ua.password_hash, up.display_name 
         FROM users u 
         JOIN user_auth ua ON u.user_id = ua.user_id 
         LEFT JOIN user_profiles up ON u.user_id = up.user_id 
         WHERE u.username = ? AND ua.provider = 'local'`,
        [username]
      );

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: "아이디 또는 비밀번호가 올바르지 않습니다.",
        });
      }

      const user = users[0];

      // 비밀번호 검증
      const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
      );
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "아이디 또는 비밀번호가 올바르지 않습니다.",
        });
      }

      // JWT 토큰 생성
      const token = jwt.sign(
        {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      // 사용자 정보에서 민감한 데이터 제거
      const userData = {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        display_name: user.display_name || user.username,
      };

      res.json({
        success: true,
        message: "로그인 성공",
        data: {
          token,
          user: userData,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        success: false,
        message: "로그인 중 오류가 발생했습니다.",
      });
    }
  }

  // 프로필 조회
  async getProfile(req, res) {
    try {
      const { user_id } = req.user;

      const users = await executeQuery(
        `SELECT u.user_id, u.username, u.email, up.display_name, up.bio, up.profile_image_url
         FROM users u 
         LEFT JOIN user_profiles up ON u.user_id = up.user_id 
         WHERE u.user_id = ?`,
        [user_id]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "사용자를 찾을 수 없습니다.",
        });
      }

      const user = users[0];

      res.json({
        success: true,
        data: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          display_name: user.display_name || user.username,
          bio: user.bio,
          profile_image_url: user.profile_image_url,
        },
      });
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({
        success: false,
        message: "프로필 조회 중 오류가 발생했습니다.",
      });
    }
  }
}

module.exports = new UserController();
