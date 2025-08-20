const { executeQuery } = require("../models");

class GroupController {
  // 그룹 목록 조회
  async getGroups(req, res) {
    try {
      const { user_id } = req.user;
      const { category, emotion } = req.query;

      console.log("Getting groups for user:", user_id);

      // 간단하고 안전한 쿼리로 시작
      let query = `
        SELECT g.*, 
        u.display_name as creator_name
        FROM \`groups\` g
        LEFT JOIN user_profiles u ON g.creator_id = u.user_id
        WHERE 1=1
      `;

      const params = [];

      if (category && category !== "all") {
        query += " AND g.category = ?";
        params.push(category);
      }

      if (emotion) {
        query += " AND g.target_emotion = ?";
        params.push(emotion);
      }

      query += " ORDER BY g.created_at DESC";

      console.log("Query:", query);
      console.log("Params:", params);

      const groups = await executeQuery(query, params);
      console.log("Groups found:", groups.length);

      // 각 그룹에 대해 멤버 수와 사용자 역할을 별도로 조회
      const groupsWithDetails = await Promise.all(
        groups.map(async (group) => {
          // 멤버 수 조회
          const [memberCount] = await executeQuery(
            "SELECT COUNT(*) as count FROM group_members WHERE group_id = ?",
            [group.group_id]
          );

          // 사용자의 그룹 참여 여부 조회
          const [userMembership] = await executeQuery(
            "SELECT role FROM group_members WHERE group_id = ? AND user_id = ?",
            [group.group_id, user_id]
          );

          return {
            ...group,
            member_count: memberCount.count,
            user_role: userMembership ? userMembership.role : null,
          };
        })
      );

      res.json({
        success: true,
        message: "그룹 목록을 성공적으로 가져왔습니다.",
        data: groupsWithDetails,
      });
    } catch (error) {
      console.error("Error in getGroups:", error);
      console.error("Error stack:", error.stack);

      res.status(500).json({
        success: false,
        message: "그룹 목록을 가져오는 중 오류가 발생했습니다.",
        error: error.message,
        details: {
          code: error.code,
          errno: error.errno,
          sqlState: error.sqlState,
          sqlMessage: error.sqlMessage,
        },
      });
    }
  }

  // 그룹 생성
  async createGroup(req, res) {
    try {
      const { user_id } = req.user;
      const { name, description, category, target_emotion, max_members } =
        req.body;

      if (!name || !description) {
        return res.status(400).json({
          success: false,
          message: "그룹명과 설명은 필수입니다.",
        });
      }

      const result = await executeQuery(
        "INSERT INTO `groups` (name, description, creator_id, category, target_emotion, max_members) VALUES (?, ?, ?, ?, ?, ?)",
        [
          name,
          description,
          user_id,
          category || "general",
          target_emotion,
          max_members || 10,
        ]
      );

      const groupId = result.insertId;

      // 생성자를 그룹 관리자로 추가
      await executeQuery(
        "INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)",
        [groupId, user_id, "admin"]
      );

      res.status(201).json({
        success: true,
        message: "그룹이 성공적으로 생성되었습니다.",
        data: { group_id: groupId },
      });
    } catch (error) {
      console.error("Error in createGroup:", error);
      res.status(500).json({
        success: false,
        message: "그룹 생성 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }

  // 그룹 상세 정보 조회
  async getGroupDetail(req, res) {
    try {
      const { id } = req.params;
      const { user_id } = req.user;

      const [group] = await executeQuery(
        `
        SELECT g.*, 
        u.display_name as creator_name,
        COUNT(gm.user_id) as member_count
        FROM \`groups\` g
        LEFT JOIN user_profiles u ON g.creator_id = u.user_id
        LEFT JOIN group_members gm ON g.group_id = gm.group_id
        WHERE g.group_id = ?
        GROUP BY g.group_id
      `,
        [id]
      );

      if (!group) {
        return res.status(404).json({
          success: false,
          message: "그룹을 찾을 수 없습니다.",
        });
      }

      // 그룹 멤버 목록 조회
      const members = await executeQuery(
        `
        SELECT gm.*, u.display_name, u.profile_image
        FROM group_members gm
        JOIN user_profiles u ON gm.user_id = u.user_id
        WHERE gm.group_id = ?
        ORDER BY gm.joined_at ASC
      `,
        [id]
      );

      // 사용자의 그룹 참여 여부 확인
      const [userMembership] = await executeQuery(
        "SELECT role FROM group_members WHERE group_id = ? AND user_id = ?",
        [id, user_id]
      );

      res.json({
        success: true,
        message: "그룹 정보를 성공적으로 가져왔습니다.",
        data: {
          ...group,
          members,
          user_role: userMembership ? userMembership.role : null,
        },
      });
    } catch (error) {
      console.error("Error in getGroupDetail:", error);
      res.status(500).json({
        success: false,
        message: "그룹 정보를 가져오는 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }

  // 그룹 참여
  async joinGroup(req, res) {
    try {
      const { id } = req.params;
      const { user_id } = req.user;

      // 이미 참여 중인지 확인
      const [existing] = await executeQuery(
        "SELECT * FROM group_members WHERE group_id = ? AND user_id = ?",
        [id, user_id]
      );

      if (existing) {
        return res.status(400).json({
          success: false,
          message: "이미 참여 중인 그룹입니다.",
        });
      }

      // 그룹 최대 인원 확인
      const [group] = await executeQuery(
        "SELECT max_members FROM `groups` WHERE group_id = ?",
        [id]
      );

      const [memberCount] = await executeQuery(
        "SELECT COUNT(*) as count FROM group_members WHERE group_id = ?",
        [id]
      );

      if (memberCount.count >= group.max_members) {
        return res.status(400).json({
          success: false,
          message: "그룹 최대 인원에 도달했습니다.",
        });
      }

      await executeQuery(
        "INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)",
        [id, user_id, "member"]
      );

      res.json({
        success: true,
        message: "그룹에 성공적으로 참여했습니다.",
      });
    } catch (error) {
      console.error("Error in joinGroup:", error);
      res.status(500).json({
        success: false,
        message: "그룹 참여 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }

  // 그룹 탈퇴
  async leaveGroup(req, res) {
    try {
      const { id } = req.params;
      const { user_id } = req.user;

      const result = await executeQuery(
        "DELETE FROM group_members WHERE group_id = ? AND user_id = ?",
        [id, user_id]
      );

      if (result.affectedRows === 0) {
        return res.status(400).json({
          success: false,
          message: "참여 중이지 않은 그룹입니다.",
        });
      }

      res.json({
        success: true,
        message: "그룹에서 성공적으로 탈퇴했습니다.",
      });
    } catch (error) {
      console.error("Error in leaveGroup:", error);
      res.status(500).json({
        success: false,
        message: "그룹 탈퇴 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }

  // 추천 그룹 조회
  async getRecommendedGroups(req, res) {
    try {
      const { user_id } = req.user;

      // 사용자의 감정 로그에서 최근 감정 분석
      const [recentEmotion] = await executeQuery(
        `
        SELECT emotion, intensity 
        FROM emotion_logs 
        WHERE user_id = ? 
        ORDER BY created_at DESC 
        LIMIT 1
      `,
        [user_id]
      );

      let query = `
        SELECT g.*, 
        COUNT(gm.user_id) as member_count,
        u.display_name as creator_name
        FROM \`groups\` g
        LEFT JOIN group_members gm ON g.group_id = gm.group_id
        LEFT JOIN user_profiles u ON g.creator_id = u.user_id
        WHERE g.group_id NOT IN (
          SELECT group_id FROM group_members WHERE user_id = ?
        )
      `;

      const params = [user_id];

      if (recentEmotion && recentEmotion.emotion) {
        query += " AND g.target_emotion = ?";
        params.push(recentEmotion.emotion);
      }

      query += " GROUP BY g.group_id ORDER BY g.created_at DESC LIMIT 5";

      const groups = await executeQuery(query, params);

      res.json({
        success: true,
        message: "추천 그룹을 성공적으로 가져왔습니다.",
        data: groups,
      });
    } catch (error) {
      console.error("Error in getRecommendedGroups:", error);
      res.status(500).json({
        success: false,
        message: "추천 그룹을 가져오는 중 오류가 발생했습니다.",
        error: error.message,
      });
    }
  }
}

module.exports = GroupController;
