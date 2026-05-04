from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Index, String, Text, text as sql_text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.auth.models import User
from app.dao.database import Base


class Task(Base):
    __tablename__ = "tasks"
    __table_args__ = (
        Index("ix_tasks_assignee_id", "assignee_id"),
        Index("ix_tasks_creator_id", "creator_id"),
        Index("ix_tasks_status", "status"),
    )

    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="new", server_default=sql_text("'new'"))
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    assignee_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    creator_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))

    assignee: Mapped[User] = relationship("User", foreign_keys=[assignee_id], lazy="joined")
    creator: Mapped[User] = relationship("User", foreign_keys=[creator_id], lazy="joined")
