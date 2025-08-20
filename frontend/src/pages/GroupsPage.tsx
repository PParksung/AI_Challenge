import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { groupAPI } from "../services/api";
import { Card, CardContent } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const HeaderSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
`;

const FilterSection = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
  margin-bottom: 24px;
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 14px;
  background: white;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const GroupGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
`;

const GroupCard = styled(Card)`
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }
`;

const GroupHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
`;

const GroupCategory = styled.span`
  padding: 4px 8px;
  background: #f0f4ff;
  color: #667eea;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
`;

const GroupStats = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  font-size: 14px;
  color: #6c757d;
`;

const GroupDescription = styled.p`
  color: #4a4a4a;
  line-height: 1.6;
  margin-bottom: 16px;
`;

const GroupActions = styled.div`
  display: flex;
  gap: 8px;
`;

const CreateGroupModal = styled.div.attrs<{ isOpen: boolean }>({})`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: ${({ isOpen }) => (isOpen ? "flex" : "none")};
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled(Card)`
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6c757d;

  &:hover {
    color: #1a1a1a;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
`;

const Label = styled.label`
  font-weight: 600;
  color: #4a4a4a;
  font-size: 14px;
`;

const TextArea = styled.textarea`
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  resize: vertical;
  min-height: 100px;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 40px;
  color: #6c757d;
`;

interface Group {
  group_id: number;
  name: string;
  description: string;
  category: string;
  target_emotion?: string;
  max_members: number;
  member_count: number;
  creator_name: string;
  user_role?: string;
  created_at: string;
}

export const GroupsPage: React.FC = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [filteredGroups, setFilteredGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    description: "",
    category: "general",
    target_emotion: "",
    max_members: 10,
  });

  // 채팅 관련 상태
  const [showChatModal, setShowChatModal] = useState(false);
  const [currentChatGroup, setCurrentChatGroup] = useState<Group | null>(null);
  const [chatMessages, setChatMessages] = useState<
    Array<{
      id: number;
      user_id: number;
      username: string;
      message: string;
      timestamp: string;
    }>
  >([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    fetchGroups();
  }, []);

  // 그룹 데이터 상태 변화 추적
  useEffect(() => {
    console.log("Groups state changed:", {
      groupsCount: groups.length,
      filteredCount: filteredGroups.length,
      currentFilter: categoryFilter,
      groups: groups,
    });
  }, [groups, filteredGroups, categoryFilter]);

  useEffect(() => {
    filterGroups();
  }, [groups, categoryFilter]);

  const fetchGroups = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log("Fetching groups...");

      const response = await groupAPI.getGroups();
      console.log("Groups API response:", response);

      if (response.data.success) {
        const groupsData = response.data.data || [];
        console.log("Groups data:", groupsData);
        console.log("Groups count:", groupsData.length);
        setGroups(groupsData);
      } else {
        console.error("API response not successful:", response.data);
        setError("그룹 목록을 가져오는데 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to fetch groups:", error);
      setError("그룹 목록을 가져오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const filterGroups = () => {
    if (categoryFilter === "all") {
      setFilteredGroups(groups);
    } else {
      setFilteredGroups(
        groups.filter((group) => group.category === categoryFilter)
      );
    }
  };

  const handleCreateGroup = async () => {
    try {
      setIsLoading(true);
      const response = await groupAPI.createGroup(createForm);

      if (response.data.success) {
        setShowCreateModal(false);
        setCreateForm({
          name: "",
          description: "",
          category: "general",
          target_emotion: "",
          max_members: 10,
        });
        fetchGroups(); // 목록 새로고침
      }
    } catch (error) {
      console.error("Failed to create group:", error);
      setError("그룹 생성에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinGroup = async (groupId: number) => {
    try {
      const response = await groupAPI.joinGroup(groupId);
      if (response.data.success) {
        fetchGroups(); // 목록 새로고침
      }
    } catch (error) {
      console.error("Failed to join group:", error);
      setError("그룹 가입에 실패했습니다.");
    }
  };

  const handleLeaveGroup = async (groupId: number) => {
    try {
      const response = await groupAPI.leaveGroup(groupId);
      if (response.data.success) {
        fetchGroups(); // 목록 새로고침
      }
    } catch (error) {
      console.error("Failed to leave group:", error);
      setError("그룹 탈퇴에 실패했습니다.");
    }
  };

  // 채팅 관련 함수들
  const openChatModal = (group: Group) => {
    setCurrentChatGroup(group);
    setShowChatModal(true);
    // 임시 메시지 데이터 (실제로는 API에서 가져와야 함)
    setChatMessages([
      {
        id: 1,
        user_id: 1,
        username: "시스템",
        message: `${group.name} 그룹에 오신 것을 환영합니다!`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const closeChatModal = () => {
    setShowChatModal(false);
    setCurrentChatGroup(null);
    setChatMessages([]);
    setNewMessage("");
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !currentChatGroup) return;

    const message = {
      id: Date.now(),
      user_id: 1, // 실제로는 현재 사용자 ID
      username: "나",
      message: newMessage.trim(),
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, message]);
    setNewMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getCategoryText = (category: string) => {
    switch (category) {
      case "general":
        return "일반";
      case "emotion":
        return "감정 관리";
      case "hobby":
        return "취미";
      case "study":
        return "학습";
      case "health":
        return "건강";
      default:
        return category;
    }
  };

  if (error) {
    return (
      <PageContainer>
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p style={{ color: "#e74c3c", marginBottom: "20px" }}>{error}</p>
          <Button onClick={fetchGroups}>다시 시도</Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <HeaderSection>
        <PageTitle>정서 매칭 그룹</PageTitle>
        <Button variant="primary" onClick={() => setShowCreateModal(true)}>
          새 그룹 만들기
        </Button>
      </HeaderSection>

      <FilterSection>
        <span>카테고리:</span>
        <FilterSelect
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">전체</option>
          <option value="general">일반</option>
          <option value="emotion">감정 관리</option>
          <option value="hobby">취미</option>
          <option value="study">학습</option>
          <option value="health">건강</option>
        </FilterSelect>
      </FilterSection>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: "40px" }}>로딩 중...</div>
      ) : filteredGroups.length === 0 ? (
        <EmptyState>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}></div>
          <h3>아직 그룹이 없습니다</h3>
          <p>첫 번째 그룹을 만들어보세요!</p>
        </EmptyState>
      ) : (
        <GroupGrid>
          {filteredGroups.map((group) => (
            <GroupCard key={group.group_id}>
              <GroupHeader>
                <GroupCategory>{getCategoryText(group.category)}</GroupCategory>
                {group.user_role && (
                  <span
                    style={{
                      padding: "4px 8px",
                      background:
                        group.user_role === "admin" ? "#28a745" : "#17a2b8",
                      color: "white",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    {group.user_role === "admin" ? "관리자" : "멤버"}
                  </span>
                )}
              </GroupHeader>

              <CardContent>
                <h3 style={{ margin: "0 0 12px 0", fontSize: "18px" }}>
                  {group.name}
                </h3>

                <GroupStats>
                  <span>
                    👥 {group.member_count}/{group.max_members}명
                  </span>
                  <span>👤 {group.creator_name}</span>
                </GroupStats>

                <GroupDescription>{group.description}</GroupDescription>

                <GroupActions>
                  {group.user_role ? (
                    <>
                      <Button
                        size="small"
                        variant="primary"
                        onClick={() => openChatModal(group)}
                      >
                        💬 채팅
                      </Button>
                      <Button
                        size="small"
                        variant="outline"
                        onClick={() => handleLeaveGroup(group.group_id)}
                      >
                        탈퇴
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="small"
                      onClick={() => handleJoinGroup(group.group_id)}
                      disabled={group.member_count >= group.max_members}
                    >
                      {group.member_count >= group.max_members
                        ? "정원 마감"
                        : "가입하기"}
                    </Button>
                  )}
                </GroupActions>
              </CardContent>
            </GroupCard>
          ))}
        </GroupGrid>
      )}

      {/* 그룹 생성 모달 */}
      <CreateGroupModal isOpen={showCreateModal}>
        <ModalContent>
          <ModalHeader>
            <h2>새 그룹 만들기</h2>
            <CloseButton onClick={() => setShowCreateModal(false)}>
              ×
            </CloseButton>
          </ModalHeader>

          <FormGroup>
            <Label>그룹 이름 *</Label>
            <Input
              value={createForm.name}
              onChange={(e) =>
                setCreateForm({ ...createForm, name: e.target.value })
              }
              placeholder="그룹 이름을 입력하세요"
            />
          </FormGroup>

          <FormGroup>
            <Label>설명 *</Label>
            <TextArea
              value={createForm.description}
              onChange={(e) =>
                setCreateForm({ ...createForm, description: e.target.value })
              }
              placeholder="그룹에 대한 설명을 입력하세요"
            />
          </FormGroup>

          <FormGroup>
            <Label>카테고리</Label>
            <FilterSelect
              value={createForm.category}
              onChange={(e) =>
                setCreateForm({ ...createForm, category: e.target.value })
              }
            >
              <option value="general">일반</option>
              <option value="emotion">감정 관리</option>
              <option value="hobby">취미</option>
              <option value="study">학습</option>
              <option value="health">건강</option>
            </FilterSelect>
          </FormGroup>

          <FormGroup>
            <Label>최대 인원</Label>
            <Input
              type="number"
              value={createForm.max_members}
              onChange={(e) =>
                setCreateForm({
                  ...createForm,
                  max_members: parseInt(e.target.value),
                })
              }
              min="2"
              max="50"
            />
          </FormGroup>

          <div
            style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}
          >
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>
              취소
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateGroup}
              disabled={
                !createForm.name || !createForm.description || isLoading
              }
            >
              {isLoading ? "생성 중..." : "그룹 만들기"}
            </Button>
          </div>
        </ModalContent>
      </CreateGroupModal>

      {/* 그룹 채팅 모달 */}
      <CreateGroupModal isOpen={showChatModal}>
        <ModalContent>
          <ModalHeader>
            <h2>💬 {currentChatGroup?.name} 그룹 채팅</h2>
            <CloseButton onClick={closeChatModal}>×</CloseButton>
          </ModalHeader>

          <div
            style={{
              height: "400px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            {/* 채팅 메시지 영역 */}
            <div
              style={{
                flex: 1,
                border: "1px solid #e1e5e9",
                borderRadius: "8px",
                padding: "16px",
                overflowY: "auto",
                backgroundColor: "#f8f9fa",
                minHeight: "300px",
              }}
            >
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    marginBottom: "12px",
                    padding: "8px 12px",
                    backgroundColor: msg.user_id === 1 ? "#e3f2fd" : "#fff",
                    borderRadius: "12px",
                    border:
                      msg.user_id === 1
                        ? "1px solid #bbdefb"
                        : "1px solid #e0e0e0",
                    maxWidth: "80%",
                    marginLeft: msg.user_id === 1 ? "auto" : "0",
                    textAlign: msg.user_id === 1 ? "right" : "left",
                  }}
                >
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#666",
                      marginBottom: "4px",
                    }}
                  >
                    {msg.username} •{" "}
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </div>
                  <div style={{ wordBreak: "break-word" }}>{msg.message}</div>
                </div>
              ))}
            </div>

            {/* 메시지 입력 영역 */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "flex-end",
              }}
            >
              <TextArea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="메시지를 입력하세요..."
                style={{
                  flex: 1,
                  minHeight: "60px",
                  resize: "none",
                }}
              />
              <Button
                onClick={sendMessage}
                disabled={!newMessage.trim()}
                size="small"
              >
                전송
              </Button>
            </div>
          </div>
        </ModalContent>
      </CreateGroupModal>
    </PageContainer>
  );
};
