"""archived_services

Revision ID: dd240021d6b8
Revises: d4ea215f857f
Create Date: 2026-12-08 01:18:02.305115

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'dd240021d6b8'
down_revision: Union[str, Sequence[str], None] = 'd4ea215f857f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "list_service",
        sa.Column("archived", sa.Boolean(), server_default="false", nullable=False),
    )


def downgrade() -> None:
    op.drop_column("list_service", "archived")