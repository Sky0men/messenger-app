from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, computed_field


class SMessageCreate(BaseModel):
    receiver_id: int = Field(gt=0)
    text: str = Field(default="", max_length=4000)


class SConversationMessageCreate(BaseModel):
    text: str = Field(default="", max_length=4000)


class SMessageUpdate(BaseModel):
    text: str = Field(min_length=1, max_length=4000)


class SMessageForward(BaseModel):
    conversation_ids: list[int] = Field(min_length=1)


class SGroupConversationCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    participant_ids: list[int] = Field(min_length=1)


class SMessageSender(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str
    position: str | None = None
    avatar_url: str | None = None

    model_config = ConfigDict(from_attributes=True)


class SMessageInfo(BaseModel):
    id: int
    conversation_id: int
    sender_id: int
    text: str
    is_read: bool
    is_edited: bool = False
    is_deleted: bool = False
    edited_at: datetime | None = None
    deleted_at: datetime | None = None
    forwarded_from_message_id: int | None = None
    created_at: datetime
    sender: SMessageSender
    forwarded_from_message: "SForwardedMessageInfo | None" = Field(default=None, exclude=True)
    attachments: list["SMessageAttachment"] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)

    @computed_field
    def forwarded_from_sender(self) -> SMessageSender | None:
        if self.forwarded_from_message is None:
            return None
        return self.forwarded_from_message.sender


class SForwardedMessageInfo(BaseModel):
    id: int
    sender: SMessageSender

    model_config = ConfigDict(from_attributes=True)


class SMessageAttachment(BaseModel):
    id: int
    message_id: int
    file_url: str
    file_name: str
    content_type: str
    size: int

    model_config = ConfigDict(from_attributes=True)


class SConversationParticipant(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str
    position: str | None = None
    avatar_url: str | None = None

    model_config = ConfigDict(from_attributes=True)


class SConversationInfo(BaseModel):
    id: int
    type: str
    name: str | None = None
    participant: SConversationParticipant | None = None
    participants: list[SConversationParticipant] = Field(default_factory=list)
    last_message: SMessageInfo | None = None
    unread_count: int = 0

    model_config = ConfigDict(from_attributes=True)
