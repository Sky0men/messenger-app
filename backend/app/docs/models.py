from sqlalchemy import ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.auth.models import User
from app.dao.database import Base


class DocPage(Base):
    __tablename__ = "doc_pages"
    __table_args__ = (
        Index("ix_doc_pages_parent_id", "parent_id"),
        Index("ix_doc_pages_creator_id", "creator_id"),
        Index("ix_doc_pages_updated_by_id", "updated_by_id"),
    )

    title: Mapped[str] = mapped_column(String(255))
    content: Mapped[str] = mapped_column(Text, default="", server_default="")
    parent_id: Mapped[int | None] = mapped_column(
        ForeignKey("doc_pages.id", ondelete="CASCADE"),
        nullable=True,
    )
    creator_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    updated_by_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    creator: Mapped[User] = relationship("User", foreign_keys=[creator_id], lazy="joined")
    parent: Mapped["DocPage | None"] = relationship(
        "DocPage",
        remote_side="DocPage.id",
        lazy="selectin",
    )
    updated_by: Mapped[User | None] = relationship(
        "User",
        foreign_keys=[updated_by_id],
        lazy="joined",
    )
    attachments: Mapped[list["DocAttachment"]] = relationship(
        "DocAttachment",
        back_populates="page",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class DocAttachment(Base):
    __tablename__ = "doc_attachments"
    __table_args__ = (
        Index("ix_doc_attachments_page_id", "page_id"),
        Index("ix_doc_attachments_uploaded_by_id", "uploaded_by_id"),
    )

    page_id: Mapped[int] = mapped_column(ForeignKey("doc_pages.id", ondelete="CASCADE"))
    uploaded_by_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    file_url: Mapped[str] = mapped_column(String(500))
    file_name: Mapped[str] = mapped_column(String(255))
    content_type: Mapped[str] = mapped_column(String(120))
    size: Mapped[int] = mapped_column()

    page: Mapped[DocPage] = relationship("DocPage", back_populates="attachments")
    uploaded_by: Mapped[User] = relationship("User", lazy="joined")
