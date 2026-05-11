"""Add group conversation name

Revision ID: c2b9d1e7f4a6
Revises: b7f1d3c9e4a2
Create Date: 2026-05-09 18:20:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c2b9d1e7f4a6"
down_revision: Union[str, None] = "b7f1d3c9e4a2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("conversations", sa.Column("name", sa.String(length=120), nullable=True))


def downgrade() -> None:
    op.drop_column("conversations", "name")
