from fastapi import APIRouter, Depends, Query
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.agent.graph import run_agent_message
from app.agent.tools import (
    edit_interaction,
    interaction_to_read,
    log_interaction,
    search_hcp,
    search_materials_samples,
    suggest_followup,
    summarize_voice_note,
)
from app.db.session import get_db
from app.models import Interaction
from app.schemas import (
    AgentMessageRequest,
    AgentMessageResponse,
    FollowupRequest,
    FollowupResponse,
    InteractionCreate,
    InteractionRead,
    InteractionUpdate,
    VoiceNoteRequest,
    VoiceNoteResponse,
)

router = APIRouter(prefix="/api")


@router.get("/hcps")
async def get_hcps(q: str = "", db: AsyncSession = Depends(get_db)):
    return await search_hcp(db, q)


@router.get("/materials")
async def get_materials(q: str = "", type: str | None = Query(default=None), db: AsyncSession = Depends(get_db)):
    return await search_materials_samples(db, q, type or "material")


@router.get("/samples")
async def get_samples(q: str = "", db: AsyncSession = Depends(get_db)):
    return await search_materials_samples(db, q, "sample")


@router.post("/interactions", response_model=InteractionRead)
async def create_interaction(payload: InteractionCreate, db: AsyncSession = Depends(get_db)):
    interaction, _ = await log_interaction(db, payload)
    return interaction


@router.get("/interactions", response_model=list[InteractionRead])
async def list_interactions(db: AsyncSession = Depends(get_db)):
    stmt = (
        select(Interaction)
        .options(selectinload(Interaction.hcp), selectinload(Interaction.materials), selectinload(Interaction.samples))
        .order_by(desc(Interaction.updated_at))
    )
    rows = list((await db.execute(stmt)).scalars())
    return [await interaction_to_read(row) for row in rows]


@router.get("/interactions/{interaction_id}", response_model=InteractionRead)
async def get_interaction(interaction_id: int, db: AsyncSession = Depends(get_db)):
    stmt = (
        select(Interaction)
        .options(selectinload(Interaction.hcp), selectinload(Interaction.materials), selectinload(Interaction.samples))
        .where(Interaction.id == interaction_id)
    )
    row = (await db.execute(stmt)).scalar_one()
    return await interaction_to_read(row)


@router.put("/interactions/{interaction_id}", response_model=InteractionRead)
async def update_interaction(interaction_id: int, payload: InteractionUpdate, db: AsyncSession = Depends(get_db)):
    interaction, _, _ = await edit_interaction(db, payload, interaction_id=interaction_id)
    return interaction


@router.post("/voice-note/summarize", response_model=VoiceNoteResponse)
async def summarize_voice(payload: VoiceNoteRequest):
    return VoiceNoteResponse(summary=await summarize_voice_note(payload.transcript, payload.consent))


@router.post("/interactions/{interaction_id}/suggest-followups", response_model=FollowupResponse)
async def suggest_for_interaction(interaction_id: int, payload: FollowupRequest, db: AsyncSession = Depends(get_db)):
    payload.interaction_id = interaction_id
    return FollowupResponse(suggestions=await suggest_followup(db, payload))


@router.post("/agent/message", response_model=AgentMessageResponse)
async def post_agent_message(payload: AgentMessageRequest, db: AsyncSession = Depends(get_db)):
    return await run_agent_message(
        db,
        session_id=payload.session_id,
        message=payload.message,
        draft=payload.draft,
        interaction_id=payload.interaction_id,
    )
