from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SMessageCreate(BaseModel):
    receiver_id: int = Field(gt=0)
    text: str = Field(min_length=1, max_length=4000)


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
    created_at: datetime
    sender: SMessageSender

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
    participant: SConversationParticipant
    last_message: SMessageInfo | None = None
    unread_count: int = 0

    model_config = ConfigDict(from_attributes=True)
