import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { calendarAPI } from "../services/api";
import { Card } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import { type CalendarEvent, type CreateEventData } from "../types";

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

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background: #e1e5e9;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  overflow: hidden;
`;

const CalendarHeader = styled.div`
  display: contents;
`;

const CalendarHeaderCell = styled.div`
  padding: 12px;
  text-align: center;
  background: #667eea;
  color: #ffffff;
  font-weight: 600;
  border-right: 1px solid #e1e5e9;

  &:last-child {
    border-right: none;
  }
`;

const CalendarCell = styled.div<{
  isCurrentMonth?: boolean;
  isToday?: boolean;
  hasEvents?: boolean;
}>`
  min-height: 120px;
  padding: 8px;
  background: ${({ isCurrentMonth, isToday, hasEvents }) => {
    if (isToday) return "#e3f2fd";
    if (hasEvents) return "#f3e5f5";
    if (isCurrentMonth) return "white";
    return "#f8f9fa";
  }};
  border-right: 1px solid #e1e5e9;
  border-bottom: 1px solid #e1e5e9;
  cursor: ${({ hasEvents }) => (hasEvents ? "pointer" : "default")};

  &:last-child {
    border-right: none;
  }

  &:hover {
    background: ${({ hasEvents }) => (hasEvents ? "#e8f5e8" : "#f0f0f0")};
  }
`;

const DateNumber = styled.div<{ isCurrentMonth?: boolean; isToday?: boolean }>`
  font-weight: ${({ isToday }) => (isToday ? "700" : "400")};
  color: ${({ isCurrentMonth, isToday }) => {
    if (isToday) return "#1976d2";
    if (isCurrentMonth) return "#1a1a1a";
    return "#9e9e9e";
  }};
  margin-bottom: 4px;
`;

const EventIndicator = styled.div<{ eventType: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ eventType }) => {
    switch (eventType) {
      case "exam":
        return "#f44336";
      case "class_free":
        return "#4caf50";
      case "holiday":
        return "#ff9800";
      default:
        return "#9e9e9e";
    }
  }};
  margin: 2px 0;
`;

const EventModal = styled.div<{ isOpen: boolean }>`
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

const Select = styled.select`
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const EventList = styled.div`
  margin-top: 8px;
`;

const EventItem = styled.div<{ eventType: string }>`
  padding: 4px 8px;
  margin: 2px 0;
  background: ${({ eventType }) => {
    switch (eventType) {
      case "exam":
        return "#ffebee";
      case "class_free":
        return "#e8f5e8";
      case "holiday":
        return "#fff3e0";
      default:
        return "#f5f5f5";
    }
  }};
  border-radius: 4px;
  font-size: 12px;
  color: #1a1a1a;
  cursor: pointer;

  &:hover {
    opacity: 0.8;
  }
`;

const NavigationSection = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
`;

const MonthYearDisplay = styled.h2`
  margin: 0;
  font-size: 24px;
  color: #1a1a1a;
  min-width: 200px;
  text-align: center;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 40px;
  color: #6c757d;
`;

export const CalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvents, setSelectedEvents] = useState<CalendarEvent[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState<CreateEventData>({
    title: "",
    event_type: "exam",
    start_time: "",
    end_time: "",
  });

  useEffect(() => {
    fetchEvents();
  }, [currentDate]);

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;

      const response = await calendarAPI.getUserEvents({ year, month });

      if (response.data.success) {
        setEvents(response.data.data || []);
      } else {
        setError("이벤트 목록을 가져오는데 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to fetch events:", error);
      setError("이벤트 목록을 가져오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const firstDayOfWeek = firstDay.getDay();

    return { daysInMonth, firstDayOfWeek };
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return events.filter((event) => event.start_time.startsWith(dateStr));
  };

  const handleDateClick = (date: Date) => {
    const dateEvents = getEventsForDate(date);
    setSelectedDate(date);
    setSelectedEvents(dateEvents);
    setShowEventModal(true);
  };

  const handleCreateEvent = async () => {
    if (
      !selectedDate ||
      !createForm.title ||
      !createForm.start_time ||
      !createForm.end_time
    ) {
      setError("모든 필수 필드를 입력해주세요.");
      return;
    }

    try {
      setIsLoading(true);

      // 선택된 날짜와 시간을 결합
      const startDateTime = new Date(selectedDate);
      const [startHour, startMinute] = createForm.start_time.split(":");
      startDateTime.setHours(parseInt(startHour), parseInt(startMinute), 0, 0);

      const endDateTime = new Date(selectedDate);
      const [endHour, endMinute] = createForm.end_time.split(":");
      endDateTime.setHours(parseInt(endHour), parseInt(endMinute), 0, 0);

      // MySQL DATETIME 형식으로 변환 (YYYY-MM-DD HH:MM:SS)
      const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
      const toMySQLDateTime = (d: Date) => {
        const yyyy = d.getFullYear();
        const mm = pad(d.getMonth() + 1);
        const dd = pad(d.getDate());
        const hh = pad(d.getHours());
        const mi = pad(d.getMinutes());
        const ss = pad(d.getSeconds());
        return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
      };

      const eventData = {
        ...createForm,
        start_time: toMySQLDateTime(startDateTime),
        end_time: toMySQLDateTime(endDateTime),
      };

      const response = await calendarAPI.createEvent(eventData);

      if (response.data.success) {
        setShowCreateModal(false);
        setCreateForm({
          title: "",
          event_type: "exam",
          start_time: "",
          end_time: "",
        });
        fetchEvents();
      }
    } catch (error) {
      console.error("Failed to create event:", error);
      setError("이벤트 생성에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId: number) => {
    try {
      const response = await calendarAPI.deleteEvent(eventId);
      if (response.data.success) {
        fetchEvents();
        setSelectedEvents((prev) =>
          prev.filter((event) => event.event_id !== eventId)
        );
      }
    } catch (error) {
      console.error("Failed to delete event:", error);
      setError("이벤트 삭제에 실패했습니다.");
    }
  };

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const renderCalendar = () => {
    const { daysInMonth, firstDayOfWeek } = getDaysInMonth(currentDate);
    const days = [];

    // 이전 달의 마지막 날들 (현재 달의 첫 번째 날이 시작되는 요일 전까지)
    for (let i = 0; i < firstDayOfWeek; i++) {
      const prevMonthLastDay = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        0
      );
      const day = prevMonthLastDay.getDate() - (firstDayOfWeek - 1 - i);
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        day
      );
      const dateEvents = getEventsForDate(date);

      days.push(
        <CalendarCell
          key={`prev-${day}`}
          isCurrentMonth={false}
          hasEvents={dateEvents.length > 0}
        >
          <DateNumber isCurrentMonth={false}>{day}</DateNumber>
          {dateEvents.map((event) => (
            <EventIndicator key={event.event_id} eventType={event.event_type} />
          ))}
        </CalendarCell>
      );
    }

    // 현재 달의 날들
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        day
      );
      const dateEvents = getEventsForDate(date);
      const isToday = date.toDateString() === new Date().toDateString();

      days.push(
        <CalendarCell
          key={day}
          isCurrentMonth={true}
          isToday={isToday}
          hasEvents={dateEvents.length > 0}
          onClick={() => handleDateClick(date)}
        >
          <DateNumber isCurrentMonth={true} isToday={isToday}>
            {day}
          </DateNumber>
          {dateEvents.map((event) => (
            <EventIndicator key={event.event_id} eventType={event.event_type} />
          ))}
        </CalendarCell>
      );
    }

    // 다음 달의 첫 날들 (42개 셀을 채우기 위해)
    const totalCells = 42; // 6주 * 7일
    const remainingCells = totalCells - days.length;

    for (let day = 1; day <= remainingCells; day++) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        day
      );
      const dateEvents = getEventsForDate(date);

      days.push(
        <CalendarCell
          key={`next-${day}`}
          isCurrentMonth={false}
          hasEvents={dateEvents.length > 0}
        >
          <DateNumber isCurrentMonth={false}>{day}</DateNumber>
          {dateEvents.map((event) => (
            <EventIndicator key={event.event_id} eventType={event.event_type} />
          ))}
        </CalendarCell>
      );
    }

    return days;
  };

  const getEventTypeText = (eventType: string) => {
    switch (eventType) {
      case "exam":
        return "시험";
      case "class_free":
        return "수업";
      case "holiday":
        return "휴일";
      default:
        return eventType;
    }
  };

  if (error) {
    return (
      <PageContainer>
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p style={{ color: "#e74c3c", marginBottom: "20px" }}>{error}</p>
          <Button onClick={fetchEvents}>다시 시도</Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <HeaderSection>
        <PageTitle>학사 캘린더</PageTitle>
        <Button
          variant="primary"
          onClick={() => {
            setSelectedDate(new Date());
            setShowCreateModal(true);
          }}
        >
          새 일정 추가
        </Button>
      </HeaderSection>

      <NavigationSection>
        <Button variant="outline" onClick={() => navigateMonth("prev")}>
          ◀ 이전
        </Button>
        <MonthYearDisplay>
          {currentDate.getFullYear()}년 {currentDate.getMonth() + 1}월
        </MonthYearDisplay>
        <Button variant="outline" onClick={() => navigateMonth("next")}>
          다음 ▶
        </Button>
      </NavigationSection>

      <CalendarGrid>
        <CalendarHeader>
          <CalendarHeaderCell>일</CalendarHeaderCell>
          <CalendarHeaderCell>월</CalendarHeaderCell>
          <CalendarHeaderCell>화</CalendarHeaderCell>
          <CalendarHeaderCell>수</CalendarHeaderCell>
          <CalendarHeaderCell>목</CalendarHeaderCell>
          <CalendarHeaderCell>금</CalendarHeaderCell>
          <CalendarHeaderCell>토</CalendarHeaderCell>
        </CalendarHeader>
        {renderCalendar()}
      </CalendarGrid>

      {/* 이벤트 상세 모달 */}
      <EventModal isOpen={showEventModal}>
        <ModalContent>
          <ModalHeader>
            <h2>
              {selectedDate?.toLocaleDateString("ko-KR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </h2>
            <CloseButton onClick={() => setShowEventModal(false)}>
              ×
            </CloseButton>
          </ModalHeader>

          {selectedEvents.length === 0 ? (
            <EmptyState>
              <p>이 날에는 일정이 없습니다.</p>
              <Button
                variant="primary"
                onClick={() => {
                  setShowEventModal(false);
                  setShowCreateModal(true);
                }}
              >
                새 일정 추가
              </Button>
            </EmptyState>
          ) : (
            <EventList>
              {selectedEvents.map((event) => (
                <EventItem key={event.event_id} eventType={event.event_type}>
                  <div style={{ fontWeight: "600" }}>{event.title}</div>
                  <div style={{ fontSize: "11px", color: "#666" }}>
                    {getEventTypeText(event.event_type)} •
                    {new Date(event.start_time).toLocaleTimeString("ko-KR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    -
                    {new Date(event.end_time).toLocaleTimeString("ko-KR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <Button
                    size="small"
                    variant="outline"
                    onClick={() => handleDeleteEvent(event.event_id)}
                    style={{ marginTop: "8px" }}
                  >
                    삭제
                  </Button>
                </EventItem>
              ))}
            </EventList>
          )}
        </ModalContent>
      </EventModal>

      {/* 새 일정 생성 모달 */}
      <EventModal isOpen={showCreateModal}>
        <ModalContent>
          <ModalHeader>
            <h2>새 일정 추가</h2>
            <CloseButton onClick={() => setShowCreateModal(false)}>
              ×
            </CloseButton>
          </ModalHeader>

          <FormGroup>
            <Label>일정 제목 *</Label>
            <Input
              value={createForm.title}
              onChange={(e) =>
                setCreateForm({ ...createForm, title: e.target.value })
              }
              placeholder="일정 제목을 입력하세요"
            />
          </FormGroup>

          <FormGroup>
            <Label>일정 유형 *</Label>
            <Select
              value={createForm.event_type}
              onChange={(e) =>
                setCreateForm({
                  ...createForm,
                  event_type: e.target.value as
                    | "exam"
                    | "class_free"
                    | "holiday",
                })
              }
            >
              <option value="exam">시험</option>
              <option value="class_free">수업</option>
              <option value="holiday">휴일</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>시작 시간 *</Label>
            <Input
              type="time"
              value={createForm.start_time}
              onChange={(e) =>
                setCreateForm({ ...createForm, start_time: e.target.value })
              }
            />
          </FormGroup>

          <FormGroup>
            <Label>종료 시간 *</Label>
            <Input
              type="time"
              value={createForm.end_time}
              onChange={(e) =>
                setCreateForm({ ...createForm, end_time: e.target.value })
              }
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
              onClick={handleCreateEvent}
              disabled={
                !createForm.title ||
                !createForm.start_time ||
                !createForm.end_time ||
                isLoading
              }
            >
              {isLoading ? "생성 중..." : "일정 추가"}
            </Button>
          </div>
        </ModalContent>
      </EventModal>
    </PageContainer>
  );
};
