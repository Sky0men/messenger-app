"""Add docs

Revision ID: d4e5f6a7b8c9
Revises: f6a8b9c0d123
Create Date: 2026-05-10 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "d4e5f6a7b8c9"
down_revision: Union[str, None] = "f6a8b9c0d123"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "doc_pages",
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("content", sa.Text(), server_default="", nullable=False),
        sa.Column("creator_id", sa.Integer(), nullable=False),
        sa.Column("updated_by_id", sa.Integer(), nullable=True),
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("created_at", sa.TIMESTAMP(), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.Column("updated_at", sa.TIMESTAMP(), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.ForeignKeyConstraint(["creator_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["updated_by_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_doc_pages_creator_id", "doc_pages", ["creator_id"], unique=False)
    op.create_index("ix_doc_pages_updated_by_id", "doc_pages", ["updated_by_id"], unique=False)

    op.create_table(
        "doc_attachments",
        sa.Column("page_id", sa.Integer(), nullable=False),
        sa.Column("uploaded_by_id", sa.Integer(), nullable=False),
        sa.Column("file_url", sa.String(length=500), nullable=False),
        sa.Column("file_name", sa.String(length=255), nullable=False),
        sa.Column("content_type", sa.String(length=120), nullable=False),
        sa.Column("size", sa.Integer(), nullable=False),
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("created_at", sa.TIMESTAMP(), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.Column("updated_at", sa.TIMESTAMP(), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.ForeignKeyConstraint(["page_id"], ["doc_pages.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["uploaded_by_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_doc_attachments_page_id", "doc_attachments", ["page_id"], unique=False)
    op.create_index("ix_doc_attachments_uploaded_by_id", "doc_attachments", ["uploaded_by_id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_doc_attachments_uploaded_by_id", table_name="doc_attachments")
    op.drop_index("ix_doc_attachments_page_id", table_name="doc_attachments")
    op.drop_table("doc_attachments")
    op.drop_index("ix_doc_pages_updated_by_id", table_name="doc_pages")
    op.drop_index("ix_doc_pages_creator_id", table_name="doc_pages")
    op.drop_table("doc_pages")
