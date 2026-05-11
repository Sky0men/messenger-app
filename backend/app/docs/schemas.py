from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class SDocUser(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str
    position: str | None = None
    avatar_url: str | None = None

    model_config = ConfigDict(from_attributes=True)


class SDocPageCreate(BaseModel):
    title: str = Field(default="Новый раздел", min_length=1, max_length=255)
    content: str = Field(default="", max_length=100000)
    parent_id: int | None = Field(default=None, gt=0)


class SDocPageUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    content: str | None = Field(default=None, max_length=100000)
    parent_id: int | None = Field(default=None, gt=0)

    @model_validator(mode="after")
    def ensure_payload_is_not_empty(self):
        if not self.model_dump(exclude_unset=True):
            raise ValueError("At least one field must be provided")
        return self


class SDocPageCreateDB(SDocPageCreate):
    creator_id: int = Field(gt=0)
    updated_by_id: int | None = Field(default=None, gt=0)


class SDocPageIdFilter(BaseModel):
    id: int = Field(gt=0)


class SDocAttachmentIdFilter(BaseModel):
    id: int = Field(gt=0)


class SDocAttachmentInfo(BaseModel):
    id: int
    page_id: int
    uploaded_by_id: int
    file_url: str
    file_name: str
    content_type: str
    size: int
    created_at: datetime
    uploaded_by: SDocUser

    model_config = ConfigDict(from_attributes=True)


class SDocPageInfo(BaseModel):
    id: int
    title: str
    content: str
    parent_id: int | None = None
    creator_id: int
    updated_by_id: int | None = None
    created_at: datetime
    updated_at: datetime
    creator: SDocUser
    updated_by: SDocUser | None = None
    attachments: list[SDocAttachmentInfo] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)
