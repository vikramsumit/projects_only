from datetime import date as DateType
from datetime import datetime, time as TimeType
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


InteractionTypeValue = Literal["Meeting", "Call", "Email", "Conference", "Other"]
SentimentValue = Literal["positive", "neutral", "negative"]
CreatedViaValue = Literal["form", "chat"]


class PatchOperation(BaseModel):
    field: str
    value: object


class HCPRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    specialty: str | None = None
    affiliation: str | None = None
    email: str | None = None
    phone: str | None = None
    last_interaction_at: datetime | None = None


class CatalogItemRead(BaseModel):
    id: int
    title: str
    type: str
    product: str | None = None
    description: str | None = None


class SampleRead(BaseModel):
    id: int
    name: str
    product: str | None = None
    description: str | None = None


class MaterialSelection(BaseModel):
    id: int | None = None
    title: str
    type: str = "material"
    product: str | None = None


class SampleSelection(BaseModel):
    id: int | None = None
    name: str
    product: str | None = None
    quantity: str = "1"


class InteractionDraft(BaseModel):
    hcp_id: int | None = None
    hcp_name: str = ""
    interaction_type: InteractionTypeValue = "Meeting"
    date: DateType
    time: TimeType
    attendees: list[str] = Field(default_factory=list)
    topics_discussed: str = ""
    materials_shared: list[MaterialSelection] = Field(default_factory=list)
    samples_distributed: list[SampleSelection] = Field(default_factory=list)
    sentiment: SentimentValue = "neutral"
    outcomes: str = ""
    follow_up_actions: str = ""
    ai_suggested_followups: list[str] = Field(default_factory=list)


class InteractionCreate(InteractionDraft):
    created_via: CreatedViaValue = "form"


class InteractionUpdate(BaseModel):
    hcp_id: int | None = None
    hcp_name: str | None = None
    interaction_type: InteractionTypeValue | None = None
    date: DateType | None = None
    time: TimeType | None = None
    attendees: list[str] | None = None
    topics_discussed: str | None = None
    materials_shared: list[MaterialSelection] | None = None
    samples_distributed: list[SampleSelection] | None = None
    sentiment: SentimentValue | None = None
    outcomes: str | None = None
    follow_up_actions: str | None = None
    ai_suggested_followups: list[str] | None = None


class InteractionRead(InteractionDraft):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_via: CreatedViaValue
    created_at: datetime
    updated_at: datetime


class AgentMessageRequest(BaseModel):
    session_id: str
    message: str
    draft: InteractionDraft
    interaction_id: int | None = None


class AgentMessageResponse(BaseModel):
    reply: str
    updated_draft_patch: list[PatchOperation] = Field(default_factory=list)
    tool_calls: list[str] = Field(default_factory=list)


class VoiceNoteRequest(BaseModel):
    transcript: str
    consent: bool


class VoiceNoteResponse(BaseModel):
    summary: str


class FollowupRequest(BaseModel):
    draft: InteractionDraft
    interaction_id: int | None = None


class FollowupResponse(BaseModel):
    suggestions: list[str]
