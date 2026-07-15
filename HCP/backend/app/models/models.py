from datetime import date, datetime, time
from enum import Enum

from sqlalchemy import Column, Date, DateTime, ForeignKey, String, Table, Text, Time, func
from sqlalchemy import Enum as SAEnum
from sqlalchemy.dialects.mysql import JSON as MySQLJSON
from sqlalchemy.ext.mutable import MutableList
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import JSON

from app.models.base import Base


class InteractionType(str, Enum):
    meeting = "Meeting"
    call = "Call"
    email = "Email"
    conference = "Conference"
    other = "Other"


class Sentiment(str, Enum):
    positive = "positive"
    neutral = "neutral"
    negative = "negative"


class CreatedVia(str, Enum):
    form = "form"
    chat = "chat"


JsonList = MutableList.as_mutable(JSON().with_variant(MySQLJSON, "mysql"))


interaction_materials = Table(
    "interaction_materials",
    Base.metadata,
    Column("interaction_id", ForeignKey("interactions.id", ondelete="CASCADE"), primary_key=True),
    Column("material_id", ForeignKey("materials.id", ondelete="CASCADE"), primary_key=True),
)

interaction_samples = Table(
    "interaction_samples",
    Base.metadata,
    Column("interaction_id", ForeignKey("interactions.id", ondelete="CASCADE"), primary_key=True),
    Column("sample_id", ForeignKey("samples.id", ondelete="CASCADE"), primary_key=True),
    Column("quantity", String(20), default="1"),
)


class HCP(Base):
    __tablename__ = "hcps"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(160), index=True)
    specialty: Mapped[str | None] = mapped_column(String(120))
    affiliation: Mapped[str | None] = mapped_column(String(180))
    email: Mapped[str | None] = mapped_column(String(180))
    phone: Mapped[str | None] = mapped_column(String(60))
    last_interaction_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    interactions: Mapped[list["Interaction"]] = relationship(back_populates="hcp")


class Material(Base):
    __tablename__ = "materials"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(220), index=True)
    type: Mapped[str] = mapped_column(String(80), index=True)
    product: Mapped[str | None] = mapped_column(String(120))
    description: Mapped[str | None] = mapped_column(Text)


class Sample(Base):
    __tablename__ = "samples"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(220), index=True)
    product: Mapped[str | None] = mapped_column(String(120))
    description: Mapped[str | None] = mapped_column(Text)


class Interaction(Base):
    __tablename__ = "interactions"

    id: Mapped[int] = mapped_column(primary_key=True)
    hcp_id: Mapped[int | None] = mapped_column(ForeignKey("hcps.id"), nullable=True, index=True)
    hcp_name_snapshot: Mapped[str | None] = mapped_column(String(160), index=True)
    interaction_type: Mapped[InteractionType] = mapped_column(SAEnum(InteractionType), default=InteractionType.meeting)
    date: Mapped[date] = mapped_column(Date, default=date.today)
    time: Mapped[time] = mapped_column(Time)
    attendees: Mapped[list[str]] = mapped_column(JsonList, default=list)
    topics_discussed: Mapped[str] = mapped_column(Text, default="")
    sentiment: Mapped[Sentiment] = mapped_column(SAEnum(Sentiment), default=Sentiment.neutral)
    outcomes: Mapped[str] = mapped_column(Text, default="")
    follow_up_actions: Mapped[str] = mapped_column(Text, default="")
    ai_suggested_followups: Mapped[list[str]] = mapped_column(JsonList, default=list)
    created_via: Mapped[CreatedVia] = mapped_column(SAEnum(CreatedVia), default=CreatedVia.form)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    hcp: Mapped[HCP | None] = relationship(back_populates="interactions")
    materials: Mapped[list[Material]] = relationship(secondary=interaction_materials)
    samples: Mapped[list[Sample]] = relationship(secondary=interaction_samples)


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    interaction_id: Mapped[int | None] = mapped_column(ForeignKey("interactions.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("chat_sessions.id", ondelete="CASCADE"), index=True)
    role: Mapped[str] = mapped_column(String(20))
    content: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
