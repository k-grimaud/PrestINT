"""text_for_services

Revision ID: d4ea215f857f
Revises: 18d771b4722f
Create Date: 2026-12-02 22:26:25.527478

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'd4ea215f857f'
down_revision: Union[str, Sequence[str], None] = '18d771b4722f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.alter_column("list_service", "description", type_=sa.Text(), existing_type=sa.String(255))
    op.alter_column("ongoing_service", "context", type_=sa.Text(), existing_type=sa.String(255))


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column("list_service", "description", type_=sa.String(255), existing_type=sa.Text())
    op.alter_column("ongoing_service", "context", type_=sa.String(255), existing_type=sa.Text())
