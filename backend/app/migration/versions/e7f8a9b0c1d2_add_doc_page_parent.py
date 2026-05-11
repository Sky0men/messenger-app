"""Add doc page parent

Revision ID: e7f8a9b0c1d2
Revises: d4e5f6a7b8c9
Create Date: 2026-05-10 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "e7f8a9b0c1d2"
down_revision: Union[str, None] = "d4e5f6a7b8c9"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("doc_pages", sa.Column("parent_id", sa.Integer(), nullable=True))
    op.create_foreign_key(
        "fk_doc_pages_parent_id",
        "doc_pages",
        "doc_pages",
        ["parent_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index("ix_doc_pages_parent_id", "doc_pages", ["parent_id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_doc_pages_parent_id", table_name="doc_pages")
    op.drop_constraint("fk_doc_pages_parent_id", "doc_pages", type_="foreignkey")
    op.drop_column("doc_pages", "parent_id")
