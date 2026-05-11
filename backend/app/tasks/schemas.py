from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, computed_field, model_validator


class TaskStatus(str, Enum):
    new = "new"
    in_progress = "in_progress"
    testing = "testing"
    done = "done"
    canceled = "canceled"


class STaskUser(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str
    position: str | None = None
    avatar_url: str | None = None

    model_config = ConfigDict(from_attributes=True)


class STaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=4000)
    assignee_id: int = Field(gt=0)
    due_at: datetime | None = None
    status: TaskStatus = TaskStatus.new


class STaskCreateDB(STaskCreate):
    creator_id: int = Field(gt=0)


class STaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=4000)
    assignee_id: int | None = Field(default=None, gt=0)
    due_at: datetime | None = None
    status: TaskStatus | None = None

    @model_validator(mode="after")
    def ensure_payload_is_not_empty(self):
        if not self.model_dump(exclude_unset=True):
            raise ValueError("At least one field must be provided")
        return self


class STaskStatusUpdate(BaseModel):
    status: TaskStatus


class STaskCommentCreate(BaseModel):
    text: str = Field(min_length=1, max_length=4000)


class STaskCommentUpdate(BaseModel):
    text: str = Field(min_length=1, max_length=4000)


class STaskFilter(BaseModel):
    id: int | None = Field(default=None, gt=0)
    assignee_id: int | None = Field(default=None, gt=0)
    creator_id: int | None = Field(default=None, gt=0)
    status: TaskStatus | None = None


class STaskIdFilter(BaseModel):
    id: int = Field(gt=0)


class STaskCommentIdFilter(BaseModel):
    id: int = Field(gt=0)


class STaskInfo(BaseModel):
    id: int
    title: str
    description: str | None
    status: TaskStatus
    due_at: datetime | None
    assignee_id: int
    creator_id: int
    created_at: datetime
    updated_at: datetime
    assignee: STaskUser
    creator: STaskUser

    model_config = ConfigDict(from_attributes=True)

    @computed_field
    def task_number(self) -> str:
        return f"TASK-{self.id}"


class STaskCommentInfo(BaseModel):
    id: int
    task_id: int
    author_id: int
    text: str
    created_at: datetime
    updated_at: datetime
    author: STaskUser

    model_config = ConfigDict(from_attributes=True)
