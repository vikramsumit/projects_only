"""initial schema

Revision ID: 202607150001
Revises:
Create Date: 2026-07-15
"""

from alembic import op
import sqlalchemy as sa


revision = "202607150001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "hcps",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(160), nullable=False),
        sa.Column("specialty", sa.String(120)),
        sa.Column("affiliation", sa.String(180)),
        sa.Column("email", sa.String(180)),
        sa.Column("phone", sa.String(60)),
        sa.Column("last_interaction_at", sa.DateTime(timezone=True)),
    )
    op.create_index("ix_hcps_name", "hcps", ["name"])
    op.create_table(
        "materials",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("title", sa.String(220), nullable=False),
        sa.Column("type", sa.String(80), nullable=False),
        sa.Column("product", sa.String(120)),
        sa.Column("description", sa.Text()),
    )
    op.create_index("ix_materials_title", "materials", ["title"])
    op.create_index("ix_materials_type", "materials", ["type"])
    op.create_table(
        "samples",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(220), nullable=False),
        sa.Column("product", sa.String(120)),
        sa.Column("description", sa.Text()),
    )
    op.create_index("ix_samples_name", "samples", ["name"])
    op.create_table(
        "interactions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("hcp_id", sa.Integer(), sa.ForeignKey("hcps.id")),
        sa.Column("hcp_name_snapshot", sa.String(160)),
        sa.Column("interaction_type", sa.Enum("meeting", "call", "email", "conference", "other", name="interactiontype"), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("time", sa.Time(), nullable=False),
        sa.Column("attendees", sa.JSON(), nullable=False),
        sa.Column("topics_discussed", sa.Text(), nullable=False),
        sa.Column("sentiment", sa.Enum("positive", "neutral", "negative", name="sentiment"), nullable=False),
        sa.Column("outcomes", sa.Text(), nullable=False),
        sa.Column("follow_up_actions", sa.Text(), nullable=False),
        sa.Column("ai_suggested_followups", sa.JSON(), nullable=False),
        sa.Column("created_via", sa.Enum("form", "chat", name="createdvia"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_interactions_hcp_id", "interactions", ["hcp_id"])
    op.create_index("ix_interactions_hcp_name_snapshot", "interactions", ["hcp_name_snapshot"])
    op.create_table(
        "interaction_materials",
        sa.Column("interaction_id", sa.Integer(), sa.ForeignKey("interactions.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("material_id", sa.Integer(), sa.ForeignKey("materials.id", ondelete="CASCADE"), primary_key=True),
    )
    op.create_table(
        "interaction_samples",
        sa.Column("interaction_id", sa.Integer(), sa.ForeignKey("interactions.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("sample_id", sa.Integer(), sa.ForeignKey("samples.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("quantity", sa.String(20)),
    )
    op.create_table(
        "chat_sessions",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("interaction_id", sa.Integer(), sa.ForeignKey("interactions.id")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        "chat_messages",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("session_id", sa.String(64), sa.ForeignKey("chat_sessions.id", ondelete="CASCADE"), nullable=False),
        sa.Column("role", sa.String(20), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_chat_messages_session_id", "chat_messages", ["session_id"])


def downgrade() -> None:
    op.drop_table("chat_messages")
    op.drop_table("chat_sessions")
    op.drop_table("interaction_samples")
    op.drop_table("interaction_materials")
    op.drop_table("interactions")
    op.drop_table("samples")
    op.drop_table("materials")
    op.drop_table("hcps")
