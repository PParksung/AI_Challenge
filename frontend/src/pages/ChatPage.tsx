import React, { useState, useEffect, useRef } from "react";
import styled from "styled-components";
import { useAuth } from "../contexts/AuthContext";
import { chatAPI } from "../services/api";
import { Card, CardHeader, CardTitle } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import type { Message, Conversation } from "../types";

const ChatContainer = styled.div`
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 24px;
  height: calc(100vh - 200px);
`;

const ConversationList = styled(Card)`
  overflow-y: auto;
`;

const ConversationItem = styled.div<{ active: boolean }>`
  padding: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 8px;

  background: ${({ active }) => (active ? "#f0f4ff" : "transparent")};
  border-left: 4px solid ${({ active }) => (active ? "#667eea" : "transparent")};

  &:hover {
    background: #f8f9fa;
  }
`;

const ChatArea = styled(Card)`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const MessageBubble = styled.div<{ isUser: boolean }>`
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  align-self: ${({ isUser }) => (isUser ? "flex-end" : "flex-start")};

  background: ${({ isUser }) => (isUser ? "#667eea" : "#f1f3f4")};
  color: ${({ isUser }) => (isUser ? "white" : "#4a4a4a")};
`;

const MessageTime = styled.div<{ isUser: boolean }>`
  font-size: 12px;
  color: #adb5bd;
  margin-top: 4px;
  text-align: ${({ isUser }) => (isUser ? "right" : "left")};
`;

const InputArea = styled.div`
  display: flex;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #f1f3f4;
`;

const NewConversationButton = styled(Button)`
  margin-bottom: 16px;
  width: 100%;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  color: #6c757d;
`;

const ErrorContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
  color: #e74c3c;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #6c757d;
  text-align: center;
`;

const EmptyTitle = styled.h3`
  margin: 0 0 16px 0;
  color: #4a4a4a;
`;

const EmptyDescription = styled.p`
  margin: 0 0 24px 0;
  color: #6c757d;
`;

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 사용자 인증 시 대화 목록 로드
  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  const fetchConversations = async () => {
    try {
      setIsLoading(true);
      setError(null);
      // 대화 목록을 가져오는 별도 API가 필요하므로 임시로 빈 배열로 설정
      // TODO: 백엔드에 대화 목록 조회 API 추가 필요
      setConversations([]);
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
      setError("대화 목록을 가져오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const startNewConversation = async () => {
    if (!user?.user_id) {
      setError("사용자 정보를 찾을 수 없습니다.");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const response = await chatAPI.startConversation();

      console.log("Start conversation response:", response); // 디버깅용

      if (response.data.success) {
        // 백엔드 응답 구조에 맞게 수정
        const newConversation: Conversation = {
          conversation_id: response.data.conversation_id,
          user_id: user.user_id,
          created_at: new Date().toISOString(),
        };

        setConversations((prev) => [newConversation, ...prev]);
        setCurrentConversation(newConversation);
        setMessages([]);

        console.log("New conversation created:", newConversation); // 디버깅용
      } else {
        setError("새 대화를 시작하는데 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to start conversation:", error);
      setError("새 대화를 시작하는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !currentConversation) return;

    const userMessage: Message = {
      message_id: Date.now(),
      conversation_id: currentConversation.conversation_id,
      sender_id: user?.user_id,
      content: inputMessage,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");

    try {
      setIsLoading(true);
      setError(null);
      const response = await chatAPI.sendMessage({
        conversation_id: currentConversation.conversation_id,
        content: inputMessage,
      });

      console.log("Send message response:", response); // 디버깅용

      if (response.data.success) {
        const botResponse = response.data;
        const botMessage: Message = {
          message_id: botResponse.bot_response?.id || Date.now() + 1,
          conversation_id: currentConversation.conversation_id,
          content:
            botResponse.bot_response?.content || "응답을 받지 못했습니다.",
          created_at:
            botResponse.bot_response?.timestamp || new Date().toISOString(),
        };

        setMessages((prev) => [...prev, botMessage]);
      } else {
        setError("메시지 전송에 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      setError("메시지 전송에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const selectConversation = async (conversation: Conversation) => {
    setCurrentConversation(conversation);
    setMessages([]);

    try {
      // 선택된 대화의 메시지 기록 로드
      const response = await chatAPI.getConversationHistory(
        conversation.conversation_id
      );

      if (response.data.success) {
        setMessages(response.data.data || []);
      }
    } catch (error) {
      console.error("Failed to load conversation messages:", error);
    }
  };

  // 로딩 상태
  if (isLoading && conversations.length === 0) {
    return (
      <ChatContainer>
        <ConversationList>
          <LoadingContainer>대화 목록을 불러오는 중...</LoadingContainer>
        </ConversationList>
        <ChatArea>
          <EmptyState>
            <LoadingContainer>로딩 중...</LoadingContainer>
          </EmptyState>
        </ChatArea>
      </ChatContainer>
    );
  }

  // 오류 상태
  if (error && conversations.length === 0) {
    return (
      <ChatContainer>
        <ConversationList>
          <ErrorContainer>
            <div>{error}</div>
            <Button onClick={fetchConversations} style={{ marginTop: "16px" }}>
              다시 시도
            </Button>
          </ErrorContainer>
        </ConversationList>
        <ChatArea>
          <EmptyState>
            <ErrorContainer>{error}</ErrorContainer>
          </EmptyState>
        </ChatArea>
      </ChatContainer>
    );
  }

  return (
    <ChatContainer>
      <ConversationList>
        <NewConversationButton
          onClick={startNewConversation}
          disabled={isLoading}
        >
          새 대화 시작
        </NewConversationButton>

        {conversations.map((conversation) => (
          <ConversationItem
            key={conversation.conversation_id}
            active={
              currentConversation?.conversation_id ===
              conversation.conversation_id
            }
            onClick={() => selectConversation(conversation)}
          >
            <div>대화 {conversation.conversation_id}</div>
            <small>
              {new Date(conversation.created_at).toLocaleDateString()}
            </small>
          </ConversationItem>
        ))}

        {conversations.length === 0 && !isLoading && !error && (
          <EmptyState>
            <EmptyTitle>아직 대화가 없습니다</EmptyTitle>
            <EmptyDescription>새 대화를 시작해보세요!</EmptyDescription>
          </EmptyState>
        )}
      </ConversationList>

      <ChatArea>
        <CardHeader>
          <CardTitle>
            {currentConversation
              ? `대화 ${currentConversation.conversation_id}`
              : "새로운 대화를 시작해보세요"}
          </CardTitle>
        </CardHeader>

        <MessagesContainer>
          {messages.map((message) => (
            <MessageBubble
              key={message.message_id}
              isUser={!!message.sender_id}
            >
              <div>{message.content}</div>
              <MessageTime isUser={!!message.sender_id}>
                {new Date(message.created_at).toLocaleTimeString()}
              </MessageTime>
            </MessageBubble>
          ))}
          <div ref={messagesEndRef} />
        </MessagesContainer>

        {currentConversation && (
          <InputArea>
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="메시지를 입력하세요..."
              style={{ width: "100%" }}
              disabled={isLoading}
            />
            <Button
              onClick={sendMessage}
              disabled={isLoading || !inputMessage.trim()}
            >
              전송
            </Button>
          </InputArea>
        )}

        {!currentConversation && (
          <EmptyState>
            <EmptyTitle>새 대화를 시작해보세요</EmptyTitle>
            <EmptyDescription>
              왼쪽의 "새 대화 시작" 버튼을 클릭하여 감정 챗봇과 대화를
              시작하세요.
            </EmptyDescription>
          </EmptyState>
        )}
      </ChatArea>
    </ChatContainer>
  );
};
