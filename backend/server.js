const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// 미들웨어 설정
app.use(cors());
app.use(express.json());

// 데이터베이스 연결 테스트
const testDatabaseConnection = async () => {
  try {
    const pool = require("./config/db");
    const connection = await pool.getConnection();

    console.log("✅ 데이터베이스 연결 성공!");
    console.log(`📊 데이터베이스: ${process.env.DB_NAME}`);
    console.log(`🔌 호스트: ${process.env.DB_HOST}`);
    console.log(`👤 사용자: ${process.env.DB_USER}`);

    // 테이블 목록 확인
    const [tables] = await connection.execute("SHOW TABLES");
    console.log("📋 테이블 목록:");
    tables.forEach((table) => {
      const tableName = Object.values(table)[0];
      console.log(`   - ${tableName}`);
    });

    // 사용자 수 확인
    const [userCount] = await connection.execute(
      "SELECT COUNT(*) as count FROM users"
    );
    console.log(`👥 현재 사용자 수: ${userCount[0].count}`);

    connection.release();
  } catch (error) {
    console.error("❌ 데이터베이스 연결 실패:");
    console.error("에러 메시지:", error.message);
    console.error("에러 코드:", error.code);

    if (error.code === "ER_ACCESS_DENIED_ERROR") {
      console.log(
        "💡 해결 방법: .env 파일의 DB_USER와 DB_PASSWORD를 확인하세요"
      );
    } else if (error.code === "ER_BAD_DB_ERROR") {
      console.log("💡 해결 방법: .env 파일의 DB_NAME을 확인하세요");
    } else if (error.code === "ECONNREFUSED") {
      console.log("💡 해결 방법: MySQL 서버가 실행 중인지 확인하세요");
    }

    // 데이터베이스 연결 실패 시에도 서버는 시작
    console.log(
      "⚠️  데이터베이스 연결 실패로 서버를 시작합니다. 일부 기능이 작동하지 않을 수 있습니다."
    );
  }
};

// 기본 라우트
app.get("/", (req, res) => {
  res.send("감정 기반 챌린지 API 서버가 정상적으로 동작하고 있습니다.");
});

// 데이터베이스 상태 확인 라우트
app.get("/db-status", async (req, res) => {
  try {
    const pool = require("./config/db");
    const connection = await pool.getConnection();

    const [tables] = await connection.execute("SHOW TABLES");
    const [userCount] = await connection.execute(
      "SELECT COUNT(*) as count FROM users"
    );

    connection.release();

    res.json({
      success: true,
      message: "데이터베이스 연결 정상",
      data: {
        database: process.env.DB_NAME,
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        tables: tables.map((table) => Object.values(table)[0]),
        userCount: userCount[0].count,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "데이터베이스 연결 실패",
      error: {
        code: error.code,
        message: error.message,
      },
    });
  }
});

// API 라우트 연결 (기본 사용자 인증만)
app.use("/api/users", require("./routes/users"));
app.use("/api/challenges", require("./routes/challenges")); // 여기로 이동
app.use("/api/groups", require("./routes/groups"));
app.use("/api/reports", require("./routes/reports"));
app.use("/api/chat", require("./routes/chat"));
app.use("/api/calendar", require("./routes/calendar"));

const PORT = process.env.PORT || 3000;

// 서버 시작 시 데이터베이스 연결 테스트
app.listen(PORT, async () => {
  console.log(`🚀 서버가 ${PORT}번 포트에서 실행 중입니다.`);
  console.log("🔍 데이터베이스 연결 상태를 확인하는 중...");

  // 데이터베이스 연결 테스트 실행
  await testDatabaseConnection();

  console.log("✨ 서버 초기화 완료!");
});

// 임시 테스트 엔드포인트 (인증 없이)
app.get("/test-reports", async (req, res) => {
  try {
    const pool = require("./config/db");
    const connection = await pool.getConnection();

    // emotion_reports 테이블 구조 확인
    const [columns] = await connection.execute("DESCRIBE emotion_reports");
    console.log("Emotion reports table structure:", columns);

    // 테이블 데이터 확인
    const [reports] = await connection.execute(
      "SELECT COUNT(*) as count FROM emotion_reports"
    );
    console.log("Total reports count:", reports[0].count);

    // 샘플 데이터 확인
    const [sampleReports] = await connection.execute(
      "SELECT * FROM emotion_reports LIMIT 3"
    );
    console.log("Sample reports:", sampleReports);

    connection.release();

    res.json({
      success: true,
      tableStructure: columns,
      totalCount: reports[0].count,
      sampleData: sampleReports,
      message: "데이터베이스 테스트 완료",
    });
  } catch (error) {
    console.error("Test error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack,
    });
  }
});
